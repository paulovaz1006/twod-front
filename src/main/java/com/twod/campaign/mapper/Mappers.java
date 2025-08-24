package com.twod.campaign.mapper;

import com.fasterxml.jackson.databind.JsonNode;
import com.twod.campaign.dto.AdsDTO;
import com.twod.campaign.dto.CampaignDTO;
import com.twod.campaign.dto.CampaignMetricsDTO;
import com.twod.campaign.dto.InsightDTO;
import com.twod.campaign.entity.AdsEntity;
import com.twod.campaign.entity.CampaignEntity;
import com.twod.campaign.entity.CampaignMetricsEntity;
import com.twod.campaign.entity.InsightEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface Mappers {

    CampaignMetricsEntity campaignMetricsToEntity(CampaignMetricsDTO dto);
    CampaignEntity campaignToEntity(CampaignDTO dto);
    AdsEntity adsToEntity(AdsDTO adsDTO);

    @Mapping(target = "actions", source = "actions")
    InsightEntity insightToEntity(InsightDTO dto);

    default String map(JsonNode value) {
        return value != null ? value.toString() : null;
    }

    default JsonNode map(String value) {
        try {
            return value != null ? new com.fasterxml.jackson.databind.ObjectMapper().readTree(value) : null;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao converter String para JsonNode", e);
        }
    }
}
