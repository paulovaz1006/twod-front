package com.twod.campaign.entity;

import com.fasterxml.jackson.databind.JsonNode;
import com.vladmihalcea.hibernate.type.json.JsonBinaryType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Type;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "tb_insight")
public class InsightEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(precision = 10, scale = 6)
    private BigDecimal ctr;

    @Column(precision = 10, scale = 6)
    private BigDecimal cpm;

    // viewability NUMERIC[]
    @Column(name = "viewability", columnDefinition = "numeric[]")
    private BigDecimal[] viewability;

    // result_insight BIGINT[]
    @Column(name = "result_insight", columnDefinition = "bigint[]")
    private Long[] resultInsight;

    private Long impressions;

    // cost_per_result NUMERIC[]
    @Column(name = "cost_per_result", columnDefinition = "numeric[]")
    private BigDecimal[] costPerResult;

    @Column(precision = 10, scale = 2)
    private BigDecimal spend;

    @Column(precision = 10, scale = 6)
    private BigDecimal cpc;

    private Long clicks;

    @Column(name = "date_start")
    private LocalDate dateStart;

    @Column(name = "date_stop")
    private LocalDate dateStop;

    // JSONB no Postgres
    @Type(JsonBinaryType.class)
    @Column(columnDefinition = "jsonb")
    private JsonNode actions;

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
}
