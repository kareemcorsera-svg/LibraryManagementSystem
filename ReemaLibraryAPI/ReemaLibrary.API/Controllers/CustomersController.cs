using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReemaLibrary.Core.DTOs.Common;
using ReemaLibrary.Core.DTOs.Customers;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.API.Controllers;

[ApiController]
[Route("api/customers")]
[Produces("application/json")]
[Authorize]
public sealed class CustomersController(ICustomerRepository repo) : ControllerBase
{
    // GET /api/customers
    [HttpGet]
    public async Task<IActionResult> GetCustomers([FromQuery] CustomersQueryRequest query)
    {
        var (items, total) = await repo.GetCustomersAsync(query);
        return Ok(ApiResponse<CustomersResponse>.Ok(new CustomersResponse
        {
            Items    = items.Select(Map).ToList(),
            Total    = total,
            Page     = query.Page,
            PageSize = query.PageSize,
        }));
    }

    // GET /api/customers/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetCustomer(int id)
    {
        var c = await repo.GetCustomerByIdAsync(id);
        if (c is null) return NotFound(ApiResponse.Fail("العميل غير موجود"));
        return Ok(ApiResponse<CustomerDto>.Ok(Map(c)));
    }

    // POST /api/customers
    [HttpPost]
    public async Task<IActionResult> CreateCustomer([FromBody] CreateCustomerRequest req)
    {
        var id = await repo.CreateCustomerAsync(req);
        var c  = await repo.GetCustomerByIdAsync(id);
        return CreatedAtAction(nameof(GetCustomer), new { id },
            ApiResponse<CustomerDto>.Ok(Map(c!), "تم إضافة العميل بنجاح"));
    }

    // PUT /api/customers/{id}
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateCustomer(int id, [FromBody] UpdateCustomerRequest req)
    {
        await repo.UpdateCustomerAsync(id, req);
        return Ok(ApiResponse.Ok("تم تحديث بيانات العميل"));
    }

    // DELETE /api/customers/{id}
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteCustomer(int id)
    {
        await repo.DeleteCustomerAsync(id);
        return Ok(ApiResponse.Ok("تم حذف العميل"));
    }

    // POST /api/customers/{id}/loyalty
    [HttpPost("{id:int}/loyalty")]
    public async Task<IActionResult> AddLoyalty(int id, [FromBody] AddPointsRequest req)
    {
        await repo.AddLoyaltyPointsAsync(id, req.Points, req.PurchaseAmt);
        return Ok(ApiResponse.Ok($"تم إضافة {req.Points} نقطة للعميل"));
    }

    private static CustomerDto Map(Core.Entities.Customer c) => new()
    {
        CustomerId     = c.CustomerId,
        FullName       = c.FullName,
        Phone          = c.Phone,
        Email          = c.Email,
        Address        = c.Address,
        MembershipType = c.MembershipType,
        LoyaltyPoints  = c.LoyaltyPoints,
        TotalPurchases = c.TotalPurchases,
        IsActive       = c.IsActive,
        CreatedAt      = c.CreatedAt,
    };
}
