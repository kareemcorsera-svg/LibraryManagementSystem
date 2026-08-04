using Microsoft.Extensions.DependencyInjection;
using ReemaLibrary.Core.Interfaces;
using ReemaLibrary.Infrastructure.Repositories;
using ReemaLibrary.Infrastructure.Services;

namespace ReemaLibrary.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<IAuthRepository,      AuthRepository>();
        services.AddScoped<IAuthService,         AuthService>();
        services.AddScoped<IProductRepository,   ProductRepository>();
        services.AddScoped<ICustomerRepository,  CustomerRepository>();
        services.AddScoped<ISupplierRepository,  SupplierRepository>();
        services.AddScoped<ISaleRepository,      SaleRepository>();
        services.AddScoped<IReportRepository,    ReportRepository>();
        services.AddScoped<IInventoryRepository, InventoryRepository>();
        services.AddSingleton<IJwtService,       JwtService>();

        return services;
    }
}
