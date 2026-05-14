package com.hospital.model;
import lombok.Data;

@Data
public class Medicine {
    private Long id;
    private String name;
    private String description;
    private Integer stock;
}
