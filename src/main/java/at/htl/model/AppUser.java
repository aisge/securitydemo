package at.htl.model;

import io.quarkus.elytron.security.common.BcryptUtil;
import io.quarkus.hibernate.orm.panache.PanacheEntity;
import io.quarkus.security.jpa.Password;
import io.quarkus.security.jpa.Roles;
import io.quarkus.security.jpa.UserDefinition;
import io.quarkus.security.jpa.Username;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;

import java.util.HashSet;
import java.util.Set;

/**
 * User für Quarkus Security JPA.
 * Rollen liegen in einer eigenen Tabelle app_user_role (1:n, 1. Normalform),
 * NICHT kommagetrennt in einer Spalte.
 */
@Entity
@Table(name = "app_user")
@UserDefinition
public class AppUser extends PanacheEntity {

    @Username
    @Column(nullable = false, unique = true)
    public String username;

    @Password   // bcrypt-Hash (Standard von Security JPA)
    @Column(nullable = false)
    public String password;

    @Roles
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "app_user_role", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "role", nullable = false)
    public Set<String> roles = new HashSet<>();

    /**
     * Legt einen User an. Das Passwort wird mit bcrypt gehasht.
     * Muss innerhalb einer Transaktion aufgerufen werden.
     */
    public static AppUser add(String username, String password, String... roles) {
        AppUser user = new AppUser();
        user.username = username;
        user.password = BcryptUtil.bcryptHash(password);
        user.roles.addAll(Set.of(roles));
        user.persist();
        return user;
    }
}
