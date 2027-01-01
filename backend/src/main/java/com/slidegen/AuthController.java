package com.slidegen;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    public record RegisterReq(@NotBlank String name, @NotBlank @Email String email,
                              @NotNull @Size(min = 8, max = 72) String password) {}
    public record LoginReq(@NotBlank String email, @NotBlank String password) {}
    public record AuthDto(String token, String name, String email) {}

    private final UserRepository users;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthController(UserRepository users) { this.users = users; }

    @PostMapping("/register")
    public AuthDto register(@Valid @RequestBody RegisterReq req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        if (users.findByEmail(email).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered.");
        User u = new User();
        u.name = req.name().trim();
        u.email = email;
        u.passwordHash = encoder.encode(req.password());
        return startSession(u);
    }

    @PostMapping("/login")
    public AuthDto login(@Valid @RequestBody LoginReq req) {
        User u = users.findByEmail(req.email().trim().toLowerCase(Locale.ROOT))
            .filter(x -> encoder.matches(req.password(), x.passwordHash))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        return startSession(u);
    }

    private AuthDto startSession(User u) {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        u.tokenHash = hash(token);
        u.tokenExpiry = Instant.now().plus(Duration.ofDays(1));
        users.save(u);
        return new AuthDto(token, u.name, u.email);
    }

    static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                .digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
