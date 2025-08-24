package com.twod.campaign.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.json.JSONObject;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CampaignDTO {

    public CampaignDTO(JSONObject json) {
        this.name = json.optString("name");
    }

    private String effectiveStatus;

    private LocalDateTime startTime;

    private String idAccount;

    private String idCampaign;

    private String name;

    private String status;

    private String objective;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
