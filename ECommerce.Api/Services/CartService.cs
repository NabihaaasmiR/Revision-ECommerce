using ECommerce.Api.Data;
using ECommerce.Api.DTOs;
using ECommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Api.Services;

public class CartService : ICartService
{
    private readonly ApplicationDbContext _db;

    public CartService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<CartResponse> GetCartAsync(int userId, CancellationToken cancellationToken = default)
    {
        var cart = await GetOrCreateCartEntityAsync(userId, cancellationToken);
        return MapCart(cart);
    }

    public async Task<CartResponse> AddItemAsync(int userId, AddToCartRequest request, CancellationToken cancellationToken = default)
    {
        if (request.Quantity <= 0)
        {
            throw new ArgumentException("Quantity must be greater than zero.", nameof(request.Quantity));
        }

        var product = await _db.Products
            .FirstOrDefaultAsync(p => p.ProductId == request.ProductId, cancellationToken)
            ?? throw new KeyNotFoundException("Product not found.");

        if (!product.IsActive)
        {
            throw new InvalidOperationException("Product is unavailable.");
        }

        var cart = await GetOrCreateCartEntityAsync(userId, cancellationToken);
        var existingItem = cart.Items.FirstOrDefault(i => i.ProductId == request.ProductId);
        var desiredQuantity = (existingItem?.Quantity ?? 0) + request.Quantity;

        if (desiredQuantity > product.StockQuantity)
        {
            throw new InvalidOperationException($"Only {product.StockQuantity} unit(s) available in stock.");
        }

        if (existingItem is null)
        {
            cart.Items.Add(new CartItem
            {
                CartId = cart.CartId,
                ProductId = product.ProductId,
                Product = product,
                Quantity = request.Quantity,
                CreatedAt = DateTime.UtcNow
            });
        }
        else
        {
            existingItem.Quantity = desiredQuantity;
        }

        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);

        var reloaded = await GetOrCreateCartEntityAsync(userId, cancellationToken);
        return MapCart(reloaded);
    }

    public async Task<CartResponse> UpdateItemQuantityAsync(
        int userId,
        int productId,
        UpdateCartItemRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.Quantity <= 0)
        {
            throw new ArgumentException("Quantity must be greater than zero.", nameof(request.Quantity));
        }

        var cart = await GetOrCreateCartEntityAsync(userId, cancellationToken);
        var item = cart.Items.FirstOrDefault(i => i.ProductId == productId)
            ?? throw new KeyNotFoundException("Cart item not found.");

        var product = item.Product
            ?? await _db.Products.FirstOrDefaultAsync(p => p.ProductId == productId, cancellationToken)
            ?? throw new KeyNotFoundException("Product not found.");

        if (!product.IsActive)
        {
            throw new InvalidOperationException("Product is unavailable.");
        }

        if (request.Quantity > product.StockQuantity)
        {
            throw new InvalidOperationException($"Only {product.StockQuantity} unit(s) available in stock.");
        }

        item.Quantity = request.Quantity;
        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);

        var reloaded = await GetOrCreateCartEntityAsync(userId, cancellationToken);
        return MapCart(reloaded);
    }

    public async Task<CartResponse> RemoveItemAsync(int userId, int productId, CancellationToken cancellationToken = default)
    {
        var cart = await GetOrCreateCartEntityAsync(userId, cancellationToken);
        var item = cart.Items.FirstOrDefault(i => i.ProductId == productId)
            ?? throw new KeyNotFoundException("Cart item not found.");

        cart.Items.Remove(item);
        _db.CartItems.Remove(item);
        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);

        var reloaded = await GetOrCreateCartEntityAsync(userId, cancellationToken);
        return MapCart(reloaded);
    }

    private async Task<Cart> GetOrCreateCartEntityAsync(int userId, CancellationToken cancellationToken)
    {
        var cart = await _db.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);

        if (cart is not null)
        {
            return cart;
        }

        cart = new Cart
        {
            UserId = userId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        _db.Carts.Add(cart);
        await _db.SaveChangesAsync(cancellationToken);
        return cart;
    }

    private static CartResponse MapCart(Cart cart)
    {
        var itemDtos = cart.Items
            .Where(i => i.Product is not null)
            .Select(i =>
            {
                var subtotal = i.Product!.Price * i.Quantity;
                return new CartItemResponse(
                    i.CartItemId,
                    i.ProductId,
                    i.Product.ProductName,
                    i.Product.Price,
                    i.Quantity,
                    i.Product.StockQuantity,
                    subtotal
                );
            })
            .ToList();

        return new CartResponse(
            cart.CartId,
            itemDtos,
            itemDtos.Sum(x => x.Quantity),
            itemDtos.Sum(x => x.Subtotal)
        );
    }
}