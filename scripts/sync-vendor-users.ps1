$SUPABASE_URL = "https://wgtuxfywpnnpybzmbbtv.supabase.co"
$ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndndHV4Znl3cG5ucHliem1iYnR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5MzAxNDUsImV4cCI6MjA5OTUwNjE0NX0.rBMKM1-ubXMzmlXGlxsWMaYQIyvbe69EmQi_QdobenA"

$headers = @{
    "apikey"        = $ANON_KEY
    "Authorization" = "Bearer $ANON_KEY"
    "Content-Type"  = "application/json"
    "Prefer"        = "return=representation"
}

Write-Host "Fetching existing vendors..."
$vendors = Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/vendors?select=id,name,email,phone,status" -Headers $headers -Method GET

foreach ($vendor in $vendors) {
    try {
        $vendorUser = @{
            vendor_id = $vendor.id
            name = $vendor.name
            email = $vendor.email
            phone = $vendor.phone
            password = "password123"
            status = $vendor.status
        }
        $vuBody = $vendorUser | ConvertTo-Json
        $vu = Invoke-RestMethod `
            -Uri "$SUPABASE_URL/rest/v1/vendor_users" `
            -Headers $headers `
            -Method POST `
            -Body $vuBody
        Write-Host "✅ Inserted vendor_user for: $($vendor.name) (Password: password123)" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed to insert vendor_user for $($vendor.email): $_" -ForegroundColor Yellow
    }
}
