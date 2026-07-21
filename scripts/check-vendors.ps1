$SUPABASE_URL = "https://wgtuxfywpnnpybzmbbtv.supabase.co"
$ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndndHV4Znl3cG5ucHliem1iYnR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5MzAxNDUsImV4cCI6MjA5OTUwNjE0NX0.rBMKM1-ubXMzmlXGlxsWMaYQIyvbe69EmQi_QdobenA"

$headers = @{
    "apikey"        = $ANON_KEY
    "Authorization" = "Bearer $ANON_KEY"
    "Content-Type"  = "application/json"
}

Write-Host "=== Checking vendors table ===" -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod `
        -Uri "$SUPABASE_URL/rest/v1/vendors?select=*&limit=10" `
        -Headers $headers `
        -Method GET
    Write-Host "Existing records:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 5
} catch {
    Write-Host "Error fetching vendors: $($_.Exception.Message)" -ForegroundColor Red
    # Try to get the response body for more detail
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    Write-Host "Response body: $($reader.ReadToEnd())" -ForegroundColor Yellow
}
