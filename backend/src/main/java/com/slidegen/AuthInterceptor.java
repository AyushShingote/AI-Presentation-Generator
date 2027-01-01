package com.slidegen;
import jakarta.servlet.http.*;
import java.time.Instant;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AuthInterceptor implements HandlerInterceptor {
    private final UserRepository users;

    public AuthInterceptor(UserRepository users) { this.users = users; }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) return true;
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            User u = users.findByTokenHash(AuthController.hash(header.substring(7))).orElse(null);
            if (u != null && u.tokenExpiry.isAfter(Instant.now())) {
                req.setAttribute("userId", u.id);
                return true;
            }
        }
        res.sendError(401, "Please log in.");
        return false;
    }
}
