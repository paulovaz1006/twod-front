package com.twod.campaign.dto;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InsightDTO {
    private Long id;
    private BigDecimal ctr;
    private BigDecimal cpm;

    private List<BigDecimal> viewability;
    private List<Long> resultInsight;
    private Long impressions;

    private List<BigDecimal> costPerResult;
    private BigDecimal spend;
    private BigDecimal cpc;
    private Long clicks;

    private LocalDate dateStart;
    private LocalDate dateStop;

    private JsonNode actions;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
