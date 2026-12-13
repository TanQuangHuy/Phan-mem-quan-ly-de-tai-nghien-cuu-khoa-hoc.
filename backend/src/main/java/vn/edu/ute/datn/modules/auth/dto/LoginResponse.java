package vn.edu.ute.datn.modules.auth.dto;

import java.util.List;

public record LoginResponse(String accessToken, String tokenType, long expiresIn,
                            Long userId, String username, String fullName, List<String> roles) { }
