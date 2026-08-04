using ReemaLibrary.Core.DTOs.Customers;
using ReemaLibrary.Core.Entities;

namespace ReemaLibrary.Core.Interfaces;

public interface ICustomerRepository
{
    Task<(List<Customer> items, int total)> GetCustomersAsync(CustomersQueryRequest query);
    Task<Customer?> GetCustomerByIdAsync(int customerId);
    Task<int> CreateCustomerAsync(CreateCustomerRequest req);
    Task UpdateCustomerAsync(int customerId, UpdateCustomerRequest req);
    Task DeleteCustomerAsync(int customerId);
    Task AddLoyaltyPointsAsync(int customerId, int points, decimal purchaseAmt);
}
