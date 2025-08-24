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
public class AdsDTO {
    private String name;
    private String idAdset;
    private String idAds;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
