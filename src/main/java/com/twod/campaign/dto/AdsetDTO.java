package com.twod.campaign.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdsetDTO {
    private Long id;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Double lifetimeBudget;
    private String name;
    private Double dailyBudget;
    private String idAdset;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
