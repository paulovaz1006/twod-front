package com.twod.campaign.modules.meta.metaMetrics;

import com.twod.campaign.dto.*;
import com.twod.campaign.entity.AdsEntity;
import com.twod.campaign.entity.CampaignEntity;
import com.twod.campaign.entity.CampaignMetricsEntity;
import com.twod.campaign.entity.InsightEntity;
import com.twod.campaign.mapper.Mappers;
import com.twod.campaign.modules.meta.ads.AdsRepository;
import com.twod.campaign.modules.meta.adset.AdsetRepository;
import com.twod.campaign.modules.meta.adset.AdsetService;
import com.twod.campaign.modules.meta.campaign.CampaignRepository;
import com.twod.campaign.modules.meta.campaign.CampaignService;
import com.twod.campaign.modules.meta.ads.AdsService;
import com.twod.campaign.modules.meta.insight.InsightRepository;
import com.twod.campaign.modules.meta.insight.InsightsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class MetaMetricsService {
    @Autowired
    private CampaignService campaignService;

    @Autowired
    private AdsService adsService;

    @Autowired
    private AdsetService adsetService;

    @Autowired
    private InsightsService insightsService;

    @Autowired
    InsightRepository insightRepository;

    @Autowired
    CampaignRepository campaignRepository;

    @Autowired
    MetaMetricsRepository metaMetricsRepository;

    @Autowired
    AdsRepository adsRepository;

    @Autowired
    AdsetRepository adsetRepository;

    @Autowired
    private Mappers mappers;


    public void saveCampaignMetrics(CampaignMetricsDTO campaignMetricsDTO) {
        CampaignMetricsEntity campaignMetricEntity = mappers.campaignMetricsToEntity(campaignMetricsDTO);
        metaMetricsRepository.save(campaignMetricEntity);
    }

    public void saveCampaign(CampaignDTO campaignDTO) {
        CampaignEntity campaignEntity = mappers.campaignToEntity(campaignDTO);
        campaignRepository.save(campaignEntity);
    }

    public void saveAds(AdsDTO adsDTO) {
        AdsEntity adsEntity = mappers.adsToEntity(adsDTO);
        adsRepository.save(adsEntity);
    }

    public void saveInsight(InsightDTO insightDTO) {
        InsightEntity insightEntity = mappers.insightToEntity(insightDTO);
        insightRepository.save(insightEntity);
    }

    public List<CampaignMetricsDTO> getCampaigns() {
        List<CampaignDTO> campaigns = campaignService.getCampaigns();
        List<CampaignMetricsDTO> listCampaigns = new ArrayList<>();
        CampaignMetricsDTO campaignMetricsDTO = new CampaignMetricsDTO();

        if (campaigns != null) {
            for (CampaignDTO campaign : campaigns) {
                if (!"PAUSED".equals(campaign.getStatus())) {
                    String idCampaign = campaign.getIdCampaign();
                    AdsDTO adsCampaign = adsService.getAdsCampaign(idCampaign);
                    AdsetDTO adsetCampaign = adsetService.getAdSetsCampaign(idCampaign);
                   // InsightDTO getInsightCampaign = insightsService.getInsightCampaign(idCampaign);

                    campaignMetricsDTO.setIdCampaign(campaign.getIdCampaign());
                    campaignMetricsDTO.setProject(campaign.getName());
                    campaignMetricsDTO.setManager(campaign.getIdAccount());
                    campaignMetricsDTO.setOrigin("Meta");

                    if (adsCampaign == null) {
                        campaignMetricsDTO.setIdPost(adsCampaign.getIdAds());
                    }

                    if (adsetCampaign == null) {
                       campaignMetricsDTO.setCountry(adsetCampaign.getName());
                    }

//                    if (getInsightCampaign != null) {
//                        int resultCampaign = 0;
//                        if (getInsightCampaign.getResultInsight() != null && !getInsightCampaign.getResultInsight().isEmpty()) {
//                            resultCampaign = getInsightCampaign.getResultInsight().get(0).intValue();
//                        }
//                        campaignMetricsDTO.setResultCampaign(resultCampaign);
//
//                        campaignMetricsDTO.setImpressions(
//                                getInsightCampaign.getImpressions() != null ? getInsightCampaign.getImpressions().intValue() : 0
//                        );
//
//                        campaignMetricsDTO.setInvestment(
//                                getInsightCampaign.getSpend() != null ? getInsightCampaign.getSpend().doubleValue() : 0.0
//                        );
//
//                        campaignMetricsDTO.setCpc(
//                                getInsightCampaign.getCpc() != null ? getInsightCampaign.getCpc().doubleValue() : 0.0
//                        );
//
//                        double cprValue = 0.0;
//                        if (getInsightCampaign.getCostPerResult() != null && !getInsightCampaign.getCostPerResult().isEmpty()) {
//                            cprValue = getInsightCampaign.getCostPerResult().get(0).doubleValue();
//                        }
//                        campaignMetricsDTO.setCpr(cprValue);
//
//                        campaignMetricsDTO.setCtr(
//                                getInsightCampaign.getCtr() != null ? getInsightCampaign.getCtr().doubleValue() : 0.0
//                        );
//
//                        campaignMetricsDTO.setEcpm(
//                                getInsightCampaign.getCpm() != null ? getInsightCampaign.getCpm().doubleValue() : 0.0
//                        );
//
//                        campaignMetricsDTO.setClicks(
//                                getInsightCampaign.getClicks() != null ? getInsightCampaign.getClicks().intValue() : 0
//                        );
//                    }


                    double profit = campaignMetricsDTO.getRevenue() - campaignMetricsDTO.getInvestment();
                    campaignMetricsDTO.setProfit(profit);

                    double roi = 0.0;
                    if (campaignMetricsDTO.getInvestment() > 0) {
                        roi = (campaignMetricsDTO.getProfit() / campaignMetricsDTO.getInvestment()) * 100.0;
                    }

                    campaignMetricsDTO.setRoi(roi);
                    listCampaigns.add(campaignMetricsDTO);

                    saveCampaign(campaign);
                    saveAds(adsCampaign);
//                    saveInsight(getInsightCampaign);
                    saveCampaignMetrics(campaignMetricsDTO);
                    break;
                }
            }
        }

        return listCampaigns;
    }
}
