# ExpenseEase API test script. Run with the server already running:
#   cd server
#   powershell -ExecutionPolicy Bypass -File .\test-api.ps1
$base = "http://localhost:5000/api"
$script:pass = 0; $script:fail = 0

function Call($method, $path, $body = $null, $token = $null) {
  $headers = @{}
  if ($token) { $headers["Authorization"] = "Bearer $token" }
  $p = @{ Method = $method; Uri = "$base$path"; Headers = $headers; ContentType = "application/json"; UseBasicParsing = $true }
  if ($body) { $p.Body = ($body | ConvertTo-Json -Depth 6) }
  try {
    $r = Invoke-WebRequest @p
    return @{ Status = [int]$r.StatusCode; Body = ($r.Content | ConvertFrom-Json) }
  } catch {
    $code = 0; $content = $null
    if ($_.Exception.Response) {
      $code = [int]$_.Exception.Response.StatusCode
      try { $content = $_.ErrorDetails.Message | ConvertFrom-Json } catch {}
    }
    return @{ Status = $code; Body = $content }
  }
}

function Check($name, $condition) {
  if ($condition) { Write-Host "  PASS  $name" -ForegroundColor Green; $script:pass++ }
  else { Write-Host "  FAIL  $name" -ForegroundColor Red; $script:fail++ }
}

$stamp = Get-Date -Format "yyyyMMddHHmmss"
$today = (Get-Date).ToString("yyyy-MM-dd")
$month = (Get-Date).Month; $year = (Get-Date).Year

Write-Host "`n1. Health + auth" -ForegroundColor Cyan
Check "Health check returns 200" ((Call GET "/health").Status -eq 200)
$a = Call POST "/auth/register" @{ name = "User A"; email = "a$stamp@test.com"; password = "secret123" }
Check "Register user A (201)" ($a.Status -eq 201 -and $a.Body.token)
$b = Call POST "/auth/register" @{ name = "User B"; email = "b$stamp@test.com"; password = "secret123" }
Check "Register user B (201)" ($b.Status -eq 201)
Check "Duplicate email rejected (409)" ((Call POST "/auth/register" @{ name = "User A"; email = "a$stamp@test.com"; password = "secret123" }).Status -eq 409)
Check "Invalid email rejected (400)" ((Call POST "/auth/register" @{ name = "X Y"; email = "bad"; password = "secret123" }).Status -eq 400)
Check "Short password rejected (400)" ((Call POST "/auth/register" @{ name = "X Y"; email = "c$stamp@test.com"; password = "123" }).Status -eq 400)
$login = Call POST "/auth/login" @{ email = "a$stamp@test.com"; password = "secret123" }
Check "Login with correct password (200)" ($login.Status -eq 200 -and $login.Body.token)
Check "Login with wrong password (401)" ((Call POST "/auth/login" @{ email = "a$stamp@test.com"; password = "wrong" }).Status -eq 401)
$ta = $login.Body.token; $tb = $b.Body.token
Check "GET /auth/me with token (200)" ((Call GET "/auth/me" $null $ta).Status -eq 200)
Check "Protected route without token (401)" ((Call GET "/transactions").Status -eq 401)
Check "Protected route with fake token (401)" ((Call GET "/transactions" $null "fake.token.value").Status -eq 401)

Write-Host "`n2. Transactions" -ForegroundColor Cyan
$inc = Call POST "/transactions" @{ title = "Salary"; amount = 50000; type = "income"; category = "Salary"; date = $today; paymentMethod = "Net Banking" } $ta
Check "Add income (201)" ($inc.Status -eq 201)
$exp = Call POST "/transactions" @{ title = "Groceries"; amount = 1200; type = "expense"; category = "Food"; date = $today; description = "Weekly vegetables" } $ta
Check "Add expense (201)" ($exp.Status -eq 201)
Check "Negative amount rejected (400)" ((Call POST "/transactions" @{ title = "Bad"; amount = -5; type = "expense"; category = "Food"; date = $today } $ta).Status -eq 400)
Check "Missing title rejected (400)" ((Call POST "/transactions" @{ amount = 5; type = "expense"; category = "Food"; date = $today } $ta).Status -eq 400)
Check "Income category on expense rejected (400)" ((Call POST "/transactions" @{ title = "Bad"; amount = 5; type = "expense"; category = "Salary"; date = $today } $ta).Status -eq 400)
$expId = $exp.Body.transaction._id
$list = Call GET "/transactions" $null $ta
Check "List returns 2 transactions" ($list.Body.count -eq 2)
Check "Filter type=income returns 1" ((Call GET "/transactions?type=income" $null $ta).Body.count -eq 1)
Check "Filter category=Food returns 1" ((Call GET "/transactions?category=Food" $null $ta).Body.count -eq 1)
Check "Search 'grocer' returns 1" ((Call GET "/transactions?search=grocer" $null $ta).Body.count -eq 1)
Check "Date range (today) returns 2" ((Call GET "/transactions?startDate=$today&endDate=$today" $null $ta).Body.count -eq 2)
Check "Date range in the past returns 0" ((Call GET "/transactions?startDate=2000-01-01&endDate=2000-01-02" $null $ta).Body.count -eq 0)
Check "Invalid MongoDB id rejected (400)" ((Call GET "/transactions/abc123" $null $ta).Status -eq 400)
Check "Unknown valid id returns 404" ((Call GET "/transactions/64b7f0c2a1b2c3d4e5f60718" $null $ta).Status -eq 404)
$upd = Call PUT "/transactions/$expId" @{ amount = 1500 } $ta
Check "Edit transaction amount (200)" ($upd.Status -eq 200 -and $upd.Body.transaction.amount -eq 1500)
Call PUT "/transactions/$expId" @{ amount = 1200 } $ta | Out-Null

Write-Host "`n3. Data isolation (user B must not see user A's data)" -ForegroundColor Cyan
Check "B's list is empty" ((Call GET "/transactions" $null $tb).Body.count -eq 0)
Check "B cannot GET A's transaction (404)" ((Call GET "/transactions/$expId" $null $tb).Status -eq 404)
Check "B cannot EDIT A's transaction (404)" ((Call PUT "/transactions/$expId" @{ amount = 1 } $tb).Status -eq 404)
Check "B cannot DELETE A's transaction (404)" ((Call DELETE "/transactions/$expId" $null $tb).Status -eq 404)
Check "A's transaction still exists" ((Call GET "/transactions/$expId" $null $ta).Status -eq 200)
Check "B dashboard shows zero balance" ((Call GET "/dashboard/stats" $null $tb).Body.stats.balance -eq 0)

Write-Host "`n4. Budget" -ForegroundColor Cyan
$bud = Call POST "/budgets" @{ month = $month; year = $year; totalBudget = 5000; categoryBudgets = @(@{ category = "Food"; limit = 1000 }) } $ta
Check "Create budget (201)" ($bud.Status -eq 201)
Check "Duplicate budget rejected (409)" ((Call POST "/budgets" @{ month = $month; year = $year; totalBudget = 100 } $ta).Status -eq 409)
$got = (Call GET "/budgets?month=$month&year=$year" $null $ta).Body.budgets[0]
Check "Budget spent = 1200" ($got.spent -eq 1200)
Check "Budget remaining = 3800" ($got.remaining -eq 3800)
Check "Food category exceeded (1200 > 1000)" ($got.categoryUsage[0].exceeded -eq $true)
Check "Total budget not exceeded" ($got.exceeded -eq $false)
Check "B cannot see A's budget" ((Call GET "/budgets" $null $tb).Body.count -eq 0)
Check "B cannot delete A's budget (404)" ((Call DELETE "/budgets/$($got._id)" $null $tb).Status -eq 404)
Check "Negative budget rejected (400)" ((Call POST "/budgets" @{ month = 1; year = 2030; totalBudget = -5 } $ta).Status -eq 400)

Write-Host "`n5. Dashboard + analytics" -ForegroundColor Cyan
$dash = (Call GET "/dashboard/stats" $null $ta).Body
Check "Total income = 50000" ($dash.stats.totalIncome -eq 50000)
Check "Total expenses = 1200" ($dash.stats.totalExpenses -eq 1200)
Check "Balance = 48800" ($dash.stats.balance -eq 48800)
Check "Monthly savings = 48800" ($dash.stats.monthlySavings -eq 48800)
Check "Recent transactions returned" ($dash.recentTransactions.Count -eq 2)
$mon = (Call GET "/analytics/monthly" $null $ta).Body
Check "Monthly analytics has 12 months" ($mon.series.Count -eq 12)
Check "Analytics summary counts 2 transactions" ($mon.summary.totalTransactions -eq 2)
$cat = (Call GET "/analytics/categories" $null $ta).Body
Check "Category analytics: Food = 1200" ($cat.categories[0].category -eq "Food" -and $cat.categories[0].total -eq 1200)

Write-Host "`n6. Delete" -ForegroundColor Cyan
Check "Delete transaction (200)" ((Call DELETE "/transactions/$expId" $null $ta).Status -eq 200)
Check "Deleted transaction returns 404" ((Call GET "/transactions/$expId" $null $ta).Status -eq 404)
Check "Dashboard updated after delete (expenses = 0)" ((Call GET "/dashboard/stats" $null $ta).Body.stats.totalExpenses -eq 0)

Write-Host "`nResult: $script:pass passed, $script:fail failed" -ForegroundColor Yellow
