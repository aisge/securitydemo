package at.htl.endpoint;

import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import io.restassured.specification.RequestSpecification;
import jakarta.ws.rs.core.MediaType;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.containsString;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.CoreMatchers.notNullValue;

@QuarkusTest
class StudentEndpointTest {

    // preemptive: Credentials werden sofort mitgeschickt (ohne vorherige 401-Challenge)
    private RequestSpecification asUser() {
        return given().auth().preemptive().basic("susi", "passme");
    }

    private RequestSpecification asAdmin() {
        return given().auth().preemptive().basic("max", "passme");
    }

    @Test
    void getAllWithoutLogin_401() {
        given()
                .when().get("/students")
                .then()
                .statusCode(401);
    }

    @Test
    void getAllWithWrongPassword_401() {
        given().auth().preemptive().basic("susi", "falsch")
                .when().get("/students")
                .then()
                .statusCode(401);
    }

    @Test
    void getAllWithoutRole_403() {
        // hansi hat keine Rolle: Anmeldung klappt (LEFT JOIN), aber @RolesAllowed("user") -> 403
        given().auth().preemptive().basic("hansi", "passme")
                .when().get("/students")
                .then()
                .statusCode(403);
    }

    @Test
    void getAll() {
        asUser()
                .when().get("/students")
                .then()
                .statusCode(200)
                .body("$.size()", is(4));
    }

    @Test
    void getAllAsAdmin() {
        // max hat mehrere Rollen (admin und user) -> darf auch lesen
        asAdmin()
                .when().get("/students")
                .then()
                .statusCode(200)
                .body("$.size()", is(4));
    }

    @Test
    void get() {
        asUser()
                .when().get("/students/it0001")
                .then()
                .statusCode(200)
                .body(containsString("Muster"));
    }

    @Test
    void createAsUser_403() {
        asUser()
                .contentType(MediaType.APPLICATION_JSON)
                .body("""
                        {"userid": "if1002", "firstname": "Tom", "lastname": "Tester"}
                        """)
                .when().post("/students")
                .then()
                .statusCode(403);
    }

    @Test
    void createAndDelete() {
        asAdmin()
                .contentType(MediaType.APPLICATION_JSON)
                .body("""
                        {"userid": "if1001", "firstname": "Tom", "lastname": "Tester"}
                        """)
                .when().post("/students")
                .then()
                .statusCode(201)
                .header("Location", containsString("/students/if1001"));

        asUser()
                .when().get("/students/if1001")
                .then()
                .statusCode(200)
                .body(containsString("Tester"));

        asAdmin()
                .when().delete("/students/if1001")
                .then()
                .statusCode(204);
    }

    @Test
    void update() {
        asAdmin()
                .contentType(MediaType.APPLICATION_JSON)
                .body("""
                        {"userid": "it0001", "firstname": "Max2", "lastname": "Muster2"}
                        """)
                .when().put("/students")
                .then()
                .statusCode(204);

        asUser()
                .when().get("/students/it0001")
                .then()
                .statusCode(200)
                .body(containsString("Muster2"));

        asAdmin()
                .contentType(MediaType.APPLICATION_JSON)
                .body("""
                        {"userid": "it0001", "firstname": "Max", "lastname": "Muster"}
                        """)
                .when().put("/students")
                .then()
                .statusCode(204);
    }

    /**
     * Alternative ohne echte Anmeldung: @TestSecurity setzt User und Rollen direkt
     * (Dependency io.quarkus:quarkus-test-security).
     */
    @Test
    @TestSecurity(user = "testuser", roles = "user")
    void getAllWithTestSecurity() {
        given()
                .when().get("/students")
                .then()
                .statusCode(200);
    }

    @Test
    void passwordGenerator() {
        given()
                .when().get("/passwords/passme")
                .then()
                .statusCode(200)
                .body("salt", notNullValue())
                .body("hash", notNullValue());
    }
}
