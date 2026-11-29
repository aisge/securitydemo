package at.htl.repository;

import at.htl.model.AppUser;
import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Singleton;
import jakarta.transaction.Transactional;

/**
 * Legt beim Start die Demo-User an (Passwort jeweils: passme).
 * Nicht über import.sql, weil das Passwort mit bcrypt gehasht werden muss.
 */
@Singleton
public class UserLoader {

    @Transactional
    void loadUsers(@Observes StartupEvent event) {
        AppUser.add("max", "passme", "admin", "user");   // mehrere Rollen
        AppUser.add("susi", "passme", "user");
        AppUser.add("hansi", "passme");                  // keine Rolle -> 403
    }
}
