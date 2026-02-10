param(
  [string]$Token = "",
  [string]$BasicUser = "",
  [string]$BasicPass = ""
)

if ($Token) { $env:TOKEN = $Token }
if ($BasicUser) { $env:BASIC_USER = $BasicUser }
if ($BasicPass) { $env:BASIC_PASS = $BasicPass }

node sync-server.js
