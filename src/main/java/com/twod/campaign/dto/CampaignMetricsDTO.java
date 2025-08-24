package com.twod.campaign.dto;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Builder
@Setter
public class CampaignMetricsDTO {
    private String idCampaign;
    private String project;
    private String manager;
    private String idPost;
    private String country;

    private Double revenue;
    private Double investment;
    private Double cpc;
    private Double cpr;
    private Double ctr;
    private Double ecpm;
    private Integer clicks;
    private Integer resultCampaign;
    private Integer impressions;
    private Double viewability;
    private Double efficientTraffic;
    private Double profit;
    private Double roi;
    private String actions;
    private String origin;

    // Getters null-safe
    public String getProject() {
        return project != null ? project : "N/A";
    }

    public String getManager() {
        return manager != null ? manager : "N/A";
    }

    public String getIdPost() {
        return idPost != null ? idPost : "N/A";
    }

    public String getIdCampaign() {
        return idCampaign != null ? idCampaign : "N/A";
    }

    public String getCountry() {
        return country != null ? country : "N/A";
    }

    public String getOrigin() {
        return origin != null ? origin : "N/A";
    }

    public Double getRevenue() {
        return revenue != null ? revenue : 0.0;
    }

    public Double getInvestment() {
        return investment != null ? investment : 0.0;
    }

    public Double getCpc() {
        return cpc != null ? cpc : 0.0;
    }

    public Double getCpr() {
        return cpr != null ? cpr : 0.0;
    }

    public Double getCtr() {
        return ctr != null ? ctr : 0.0;
    }

    public Double getEcpm() {
        return ecpm != null ? ecpm : 0.0;
    }

    public Integer getClicks() {
        return clicks != null ? clicks : 0;
    }

    public Integer getResultCampaign() {
        return resultCampaign != null ? resultCampaign : 0;
    }

    public Integer getImpressions() {
        return impressions != null ? impressions : 0;
    }

    public Double getViewability() {
        return viewability != null ? viewability : 0.0;
    }

    public Double getEfficientTraffic() {
        return efficientTraffic != null ? efficientTraffic : 0.0;
    }

    public Double getProfit() {
        return profit != null ? profit : 0.0;
    }

    public Double getRoi() {
        return roi != null ? roi : 0.0;
    }

    public String getActions() {
        return actions != null ? actions : "A definir";
    }
}
