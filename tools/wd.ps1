# Shared helper: run a SPARQL query against Wikidata with retries.
$script:WD_HEADERS = @{ 'User-Agent' = 'PulsePlay-dataset-builder/1.0 (static quiz game data build)'; 'Accept' = 'application/sparql-results+json' }
function Invoke-Wikidata([string]$query, [int]$tries = 5) {
  for ($i = 1; $i -le $tries; $i++) {
    try {
      $body = 'query=' + [uri]::EscapeDataString($query)
      $r = Invoke-RestMethod -Method Post -Uri 'https://query.wikidata.org/sparql' -Headers $script:WD_HEADERS -ContentType 'application/x-www-form-urlencoded' -Body $body -TimeoutSec 120
      return $r.results.bindings
    } catch {
      $code = $_.Exception.Response.StatusCode.value__
      $wait = if ($code -eq 429) { 60 } else { 5 * $i }
      Write-Host "  query failed ($code $($_.Exception.Message)); retry $i/$tries in ${wait}s"
      Start-Sleep -Seconds $wait
    }
  }
  throw "Wikidata query failed after $tries tries"
}
function QidOf($uri) { ($uri -split '/')[-1] }
