FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["src/PoliticalTradeTracker.Api/PoliticalTradeTracker.Api.csproj", "src/PoliticalTradeTracker.Api/"]
COPY ["src/PoliticalTradeTracker.Core/PoliticalTradeTracker.Core.csproj", "src/PoliticalTradeTracker.Core/"]
COPY ["src/PoliticalTradeTracker.Infrastructure/PoliticalTradeTracker.Infrastructure.csproj", "src/PoliticalTradeTracker.Infrastructure/"]
COPY ["src/PoliticalTradeTracker.Simulator/PoliticalTradeTracker.Simulator.csproj", "src/PoliticalTradeTracker.Simulator/"]
RUN dotnet restore "src/PoliticalTradeTracker.Api/PoliticalTradeTracker.Api.csproj"
COPY . .
WORKDIR "/src/src/PoliticalTradeTracker.Api"
RUN dotnet build "PoliticalTradeTracker.Api.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "PoliticalTradeTracker.Api.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "PoliticalTradeTracker.Api.dll"]