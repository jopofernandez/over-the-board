# Cómo levantar el backend sin errores

## Si la terminal ya tiene el backend corriendo (o tira errores)

1. **Cerrá esa instancia:** en la terminal donde corre el backend, apretá **Ctrl+C** y esperá a que termine. Si no responde, cerrá la pestaña de la terminal.

2. **Matar el proceso si sigue vivo (opcional):** abrí PowerShell y ejecutá:
   ```powershell
   Get-Process -Name "OverTheBoard.Api" -ErrorAction SilentlyContinue | Stop-Process -Force
   ```

3. **En la carpeta del backend**, en una terminal **nueva**:
   ```powershell
   cd C:\Users\ezequ\over-the-board\backend
   dotnet run
   ```

4. Deberías ver algo como: `Now listening on: http://localhost:5099`. Abrí **http://localhost:5099/swagger** en el navegador para probar.

---

**Resumen:** Siempre cerrá el backend (Ctrl+C) antes de volver a hacer `dotnet run`. Si no, el proceso viejo sigue corriendo y bloquea la compilación.
