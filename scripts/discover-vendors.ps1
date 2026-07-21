$SUPABASE_URL = "https://wgtuxfywpnnpybzmbbtv.supabase.co"
$ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndndHV4Znl3cG5ucHliem1iYnR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5MzAxNDUsImV4cCI6MjA5OTUwNjE0NX0.rBMKM1-ubXMzmlXGlxsWMaYQIyvbe69EmQi_QdobenA"

$headers = @{
    "apikey"        = $ANON_KEY
    "Authorization" = "Bearer $ANON_KEY"
    "Content-Type"  = "application/json"
    "Prefer"        = "return=representation"
}

function TryInsert($body, $label) {
    Write-Host "`n--- Testing: $label ---" -ForegroundColor Yellow
    try {
        $r = Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/vendors" -Headers $headers -Method POST -Body ($body | ConvertTo-Json)
        Write-Host "SUCCESS! Inserted!" -ForegroundColor Green
        $r | ConvertTo-Json -Depth 3
        $email = $body.email
        Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/vendors?email=eq.$email" -Headers $headers -Method DELETE | Out-Null
        return $true
    } catch {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $err = $reader.ReadToEnd()
        # Only show the message part
        $errObj = $err | ConvertFrom-Json
        Write-Host "FAIL: $($errObj.message)" -ForegroundColor Red
        return $false
    }
}

# We know: id, name, slug, email, ?, ?, ?, ?, status, is_active, created_at, updated_at
# status defaults to 'pending', is_active defaults to true
# Let's try name + slug + email (the 3 non-null columns so far)

TryInsert @{ name = "Test"; slug = "test-vendor"; email = "test@v.com" } "name+slug+email"

# Try adding phone
TryInsert @{ name = "Test"; slug = "test-vendor"; email = "test@v.com"; phone = "+91 99999 00000" } "name+slug+email+phone"

# Try adding description
TryInsert @{ name = "Test"; slug = "test-vendor"; email = "test@v.com"; description = "Test desc" } "name+slug+email+description"

# Try logo_url
TryInsert @{ name = "Test"; slug = "test-vendor"; email = "test@v.com"; logo_url = "https://example.com/logo.png" } "name+slug+email+logo_url"

# Try address
TryInsert @{ name = "Test"; slug = "test-vendor"; email = "test@v.com"; address = "123 Street" } "name+slug+email+address"

# Try user_id  
TryInsert @{ name = "Test"; slug = "test-vendor"; email = "test@v.com"; user_id = "00000000-0000-0000-0000-000000000001" } "name+slug+email+user_id"
