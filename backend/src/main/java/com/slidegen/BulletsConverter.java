package com.slidegen;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.*;
import java.util.*;

@Converter
public class BulletsConverter implements AttributeConverter<List<String>, String> {
    private static final ObjectMapper MAPPER = new ObjectMapper();
    public String convertToDatabaseColumn(List<String> list) {
        try { return MAPPER.writeValueAsString(list == null ? List.of() : list); }
        catch (Exception e) { throw new IllegalStateException(e); }
    }
    public List<String> convertToEntityAttribute(String json) {
        try { return json == null ? new ArrayList<>() : MAPPER.readValue(json, new TypeReference<List<String>>() {}); }
        catch (Exception e) { throw new IllegalStateException(e); }
    }
}
