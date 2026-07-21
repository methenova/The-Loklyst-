$SUPABASE_URL = "https://wgtuxfywpnnpybzmbbtv.supabase.co"
$ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndndHV4Znl3cG5ucHliem1iYnR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5MzAxNDUsImV4cCI6MjA5OTUwNjE0NX0.rBMKM1-ubXMzmlXGlxsWMaYQIyvbe69EmQi_QdobenA"

$headers = @{
    "apikey"        = $ANON_KEY
    "Authorization" = "Bearer $ANON_KEY"
    "Content-Type"  = "application/json"
    "Prefer"        = "return=representation"
}

# Full vendor table schema discovered:
# id, name, slug, email, phone, business_type, description, logo, status, is_active, created_at, updated_at

$vendors = @(
    @{
        name          = "Rahul Sharma"
        slug          = "rahul-sharma-events"
        email         = "rahul@vendor.com"
        phone         = "+91 98765 43210"
        business_type = "Events"
        description   = "Premium event management and decoration services across Mumbai."
        logo          = $null
        status        = "active"
        is_active     = $true
    },
    @{
        name          = "Priya Nair"
        slug          = "priya-nair-catering"
        email         = "priya@vendor.com"
        phone         = "+91 91234 56789"
        business_type = "Catering"
        description   = "Authentic South Indian and continental catering for all occasions."
        logo          = $null
        status        = "active"
        is_active     = $true
    },
    @{
        name          = "Amit Verma"
        slug          = "amit-verma-photography"
        email         = "amit@vendor.com"
        phone         = "+91 99887 76655"
        business_type = "Photography"
        description   = "Professional wedding and event photography studio based in Delhi."
        logo          = $null
        status        = "active"
        is_active     = $true
    },
    @{
        name          = "Sunita Reddy"
        slug          = "sunita-reddy-decor"
        email         = "sunita@vendor.com"
        phone         = "+91 87654 32100"
        business_type = "Decoration"
        description   = "Floral and thematic decoration services for weddings and corporate events."
        logo          = $null
        status        = "active"
        is_active     = $true
    },
    @{
        name          = "Karan Mehta"
        slug          = "karan-mehta-music"
        email         = "karan@vendor.com"
        phone         = "+91 76543 21098"
        business_type = "Entertainment"
        description   = "Live music, DJ, and sound system rental services for all event types."
        logo          = $null
        status        = "pending"
        is_active     = $true
    }
)

Write-Host "=== Inserting dummy vendor data ===" -ForegroundColor Cyan
$insertedCount = 0

foreach ($vendor in $vendors) {
    $body = $vendor | ConvertTo-Json
    try {
        $r = Invoke-RestMethod `
            -Uri "$SUPABASE_URL/rest/v1/vendors" `
            -Headers $headers `
            -Method POST `
            -Body $body
        Write-Host "✅ Inserted vendor: $($vendor.name) ($($vendor.email))" -ForegroundColor Green
        
        $vendor_id = $r.id
        if ($null -eq $vendor_id -and $r.Count -gt 0) { $vendor_id = $r[0].id }

        if ($vendor_id) {
            $vendorUser = @{
                vendor_id = $vendor_id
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
        }
        
        $insertedCount++
    } catch {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $errText = $reader.ReadToEnd()
        $errObj = $errText | ConvertFrom-Json -ErrorAction SilentlyContinue
        $msg = if ($errObj) { $errObj.message } else { $errText }
        Write-Host "❌ Failed to insert $($vendor.email): $msg" -ForegroundColor Red
    }
}

Write-Host "`n=== Summary ===" -ForegroundColor Cyan
Write-Host "Inserted $insertedCount of $($vendors.Count) vendors." -ForegroundColor White

Write-Host "`n=== All vendors in table ===" -ForegroundColor Cyan
$all = Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/vendors?select=id,name,email,business_type,status" -Headers $headers -Method GET
$all | ForEach-Object {
    Write-Host "  - $($_.name) | $($_.email) | $($_.business_type) | status: $($_.status)"
}
