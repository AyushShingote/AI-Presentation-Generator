package com.slidegen;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String name;
    @Column(unique = true, nullable = false) String email;
    @Column(nullable = false) String passwordHash;
    String tokenHash;
    Instant tokenExpiry;
}
