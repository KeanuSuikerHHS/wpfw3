FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY WPFWOPDRACHT3.csproj ./
RUN dotnet restore WPFWOPDRACHT3.csproj
COPY . ./
RUN dotnet publish WPFWOPDRACHT3.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish ./
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "WPFWOPDRACHT3.dll"]