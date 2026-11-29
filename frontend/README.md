# Angular-Client (JWT)

Angular 22 (standalone, zoneless) mit Login-Formular und geschützter Seite.
Das Quarkus-Backend (Branch `jwt`) stellt das JWT selbst aus (`POST /security/login`),
der Client speichert es im LocalStorage und schickt es bei jedem Request als
`Authorization: Bearer ...` mit.

## Starten

```shell
# 1. Backend - im Projekt-Root
./mvnw quarkus:dev          # http://localhost:8080

# 2. Frontend
cd frontend
npm install
npm start                   # http://localhost:4200
```

Login mit `max` / `passme` (admin, user) oder `susi` / `passme` (user).
`susi` darf Students lesen, beim Anlegen/Löschen liefert das Backend 403.

## Ablauf

1. `/students` ohne Login -> `authGuard` leitet auf `/login` um
2. Login-Formular -> `POST /security/login` mit `{ username, password }`
3. Backend antwortet mit dem signierten JWT (Text) bzw. 401 bei falschem Passwort
4. `AuthService` speichert das Token im LocalStorage und liest `upn`, `groups`, `exp` aus dem Payload
5. `authInterceptor` hängt das Token an alle Requests ans Backend
6. Antwortet das Backend mit 401 (Token abgelaufen oder manipuliert) -> Logout und zurück zu `/login`

## Aufbau

| Datei | Inhalt |
|---|---|
| `src/environments/environment.ts` | Backend-URL |
| `src/app/auth/auth.service.ts` | Login/Logout, Token im LocalStorage, User/Rollen/Ablauf als Signals |
| `src/app/auth/auth.interceptor.ts` | funktionaler Interceptor: Bearer-Token anhängen, 401 -> Login |
| `src/app/auth/auth.guard.ts` | funktionaler Guard für `/students` |
| `src/app/login/` | Login-Formular (Reactive Forms) |
| `src/app/students/` | geschützte Seite: Liste, Anlegen, Löschen über `StudentService` |
| `src/app/app.config.ts` | `provideHttpClient(withInterceptors([authInterceptor]))` |

CORS im Backend: `quarkus.http.cors.*` in `src/main/resources/application.properties`.

**Hinweis:** Die Rollen im Client dienen nur der Anzeige. Der Client prüft die Signatur
nicht - das Backend tut das mit dem Public Key bei jedem Request (`@RolesAllowed`).
Ein Token im LocalStorage kann per XSS ausgelesen werden; in echten Projekten
deshalb kurze Laufzeiten und sauberes Escaping (macht Angular standardmäßig).

## Tests

```shell
npm test           # Vitest: AuthService, authInterceptor, authGuard, App-Komponente
```
