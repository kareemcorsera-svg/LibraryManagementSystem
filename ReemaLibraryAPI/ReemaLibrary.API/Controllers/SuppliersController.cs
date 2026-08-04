using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReemaLibrary.Core.DTOs.Common;
using ReemaLibrary.Core.DTOs.Suppliers;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.API.Controllers;

[ApiController]
[Route("api/suppliers")]
[Produces("application/json")]
[Authorize]
public sealed class SuppliersController(ISupplierRepository repo) : ControllerBase
{
    // GET /api/suppliers
    [HttpGet]
    public async Task<IActionResult> GetSuppliers([FromQuery] SuppliersQueryRequest query)
    {
        var (items, total) = await repo.GetSuppliersAsync(query);
        return Ok(ApiResponse<SuppliersResponse>.Ok(new SuppliersResponse
        {
            Items    = items.Select(Map).ToList(),
            Total    = total,
            Page     = query.Page,
            PageSize = query.PageSize,
        }));
    }

    // GET /api/suppliers/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetSupplier(int id)
    {
        var s = await repo.GetSupplierByIdAsync(id);
        if (s is null) return NotFound(ApiResponse.Fail("المورد غير موجود"));
        return Ok(ApiResponse<SupplierDto>.Ok(Map(s)));
    }

    // POST /api/suppliers
    [HttpPost]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> CreateSupplier([FromBody] CreateSupplierRequest req)
    {
        var id = await repo.CreateSupplierAsync(req);
        var s  = await repo.GetSupplierByIdAsync(id);
        return CreatedAtAction(nameof(GetSupplier), new { id },
            ApiResponse<SupplierDto>.Ok(Map(s!), "تم إضافة المورد بنجاح"));
    }

    // PUT /api/suppliers/{id}
    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> UpdateSupplier(int id, [FromBody] UpdateSupplierRequest req)
    {
        await repo.UpdateSupplierAsync(id, req);
        return Ok(ApiResponse.Ok("تم تحديث بيانات المورد"));
    }

    // DELETE /api/suppliers/{id}
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteSupplier(int id)
    {
        await repo.DeleteSupplierAsync(id);
        return Ok(ApiResponse.Ok("تم حذف المورد"));
    }

    // PATCH /api/suppliers/{id}/debt
    [HttpPatch("{id:int}/debt")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> UpdateDebt(int id, [FromBody] UpdateDebtRequest req)
    {
        await repo.UpdateDebtAsync(id, req.Amount);
        return Ok(ApiResponse.Ok("تم تحديث رصيد المورد"));
    }

    private static SupplierDto Map(Core.Entities.Supplier s) => new()
    {
        SupplierId    = s.SupplierId,
        Name          = s.Name,
        ContactPerson = s.ContactPerson,
        Phone         = s.Phone,
        Email         = s.Email,
        Address       = s.Address,
        DebtAmount    = s.DebtAmount,
        Status        = s.Status,
        Tags          = s.TagList,
        CreatedAt     = s.CreatedAt,
    };
}
