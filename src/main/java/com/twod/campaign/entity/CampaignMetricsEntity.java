package com.twod.campaign.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "tb_campaign_metrics")
public class CampaignMetricsEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 255)
    private String project;

    @Column(length = 255)
    private String manager;

    @Column(name = "id_post", length = 255)
    private String idPost;

    @Column(name = "id_campaign", length = 255)
    private String idCampaign;

    @Column(length = 100)
    private String country;

    @Column
    private Double revenue;

    @Column
    private Double investment;

    @Column
    private Double cpc;

    @Column
    private Double cpr;

    @Column
    private Double ctr;

    @Column
    private Double ecpm;

    @Column
    private Integer clicks;

    @Column(name = "result_campaign")
    private Integer resultCampaign;

    @Column
    private Integer impressions;

    @Column
    private Double viewability;

    @Column(name = "efficient_traffic")
    private Double efficientTraffic;

    @Column
    private Double profit;

    @Column
    private Double roi;

    @Column(columnDefinition = "TEXT")
    private String actions;

    @Column(length = 255)
    private String origin;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters e Setters
    public String getProject() { return project; }
    public void setProject(String project) { this.project = project; }

    public String getManager() { return manager; }
    public void setManager(String manager) { this.manager = manager; }

    public String getIdPost() { return idPost; }
    public void setIdPost(String idPost) { this.idPost = idPost; }

    public String getIdCampaign() { return idCampaign; }
    public void setIdCampaign(String idCampaign) { this.idCampaign = idCampaign; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public Double getRevenue() { return revenue; }
    public void setRevenue(Double revenue) { this.revenue = revenue; }

    public Double getInvestment() { return investment; }
    public void setInvestment(Double investment) { this.investment = investment; }

    public Double getCpc() { return cpc; }
    public void setCpc(Double cpc) { this.cpc = cpc; }

    public Double getCpr() { return cpr; }
    public void setCpr(Double cpr) { this.cpr = cpr; }

    public Double getCtr() { return ctr; }
    public void setCtr(Double ctr) { this.ctr = ctr; }

    public Double getEcpm() { return ecpm; }
    public void setEcpm(Double ecpm) { this.ecpm = ecpm; }

    public Integer getClicks() { return clicks; }
    public void setClicks(Integer clicks) { this.clicks = clicks; }

    public Integer getResultCampaign() { return resultCampaign; }
    public void setResultCampaign(Integer resultCampaign) { this.resultCampaign = resultCampaign; }

    public Integer getImpressions() { return impressions; }
    public void setImpressions(Integer impressions) { this.impressions = impressions; }

    public Double getViewability() { return viewability; }
    public void setViewability(Double viewability) { this.viewability = viewability; }

    public Double getEfficientTraffic() { return efficientTraffic; }
    public void setEfficientTraffic(Double efficientTraffic) { this.efficientTraffic = efficientTraffic; }

    public Double getProfit() { return profit; }
    public void setProfit(Double profit) { this.profit = profit; }

    public Double getRoi() { return roi; }
    public void setRoi(Double roi) { this.roi = roi; }

    public String getActions() { return actions; }
    public void setActions(String actions) { this.actions = actions; }

    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
