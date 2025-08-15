package com.twod.campaign.modules.facebook;

import com.twod.campaign.modules.facebook.adset.AdsetService;
import com.twod.campaign.modules.facebook.campaign.CampaignService;
import com.twod.campaign.modules.facebook.ads.AdsService;
import com.twod.campaign.dto.ReportCampaignDTO;
import com.twod.campaign.modules.facebook.insight.InsightsService;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReportCampaignService {
    @Autowired
    private CampaignService campaignService;

    @Autowired
    private AdsService adsService;

    @Autowired
    private AdsetService adsetService;

    @Autowired
    private InsightsService insightsService;

    public List<ReportCampaignDTO> getCampaigns() {
        List<JSONObject> campaigns = campaignService.getCampaigns();
        List<ReportCampaignDTO> listCampaigns = new ArrayList<>();
        ReportCampaignDTO reportCampaignDTO = new ReportCampaignDTO();

        if (campaigns != null) {
            for (JSONObject campaign : campaigns) {
                if (!"PAUSED".equals(campaign.optString("status"))) {
                    System.out.print("campaign: " + campaign + "\n");
                    String idCampaign = campaign.optString("id");
                    JSONObject adsCampaign = adsService.getAdsCampaign(idCampaign);
                    System.out.print("adsCampaign: " + adsCampaign + "\n");
                    JSONObject adsetCampaign = adsetService.getAdSetsCampaign(idCampaign);
                    System.out.print("adsetCampaign: " + adsetCampaign + "\n");
                    JSONObject getInsightCampaign = insightsService.getInsightCampaign(idCampaign);
                    System.out.print("getInsightCampaign: " + getInsightCampaign + "\n");

                    reportCampaignDTO.setId(campaign.optString("id", "N/A"));
                    reportCampaignDTO.setProject(campaign.optString("name", "N/A"));
                    reportCampaignDTO.setManager(campaign.optString("account_id", "N/A"));
                    reportCampaignDTO.setOrigin("Meta");

                    if (!adsCampaign.isEmpty()) {
                        reportCampaignDTO.setIdPost(adsCampaign.optString("id", "N/a"));
                    }

                    if (!adsetCampaign.isEmpty()) {
                       reportCampaignDTO.setCountry(adsetCampaign.optString("name", "N/A"));
                    }

                    if (getInsightCampaign != null && !getInsightCampaign.isEmpty()) {
                        reportCampaignDTO.setViewability(getInsightCampaign.optDouble("viewability", 0.0));
                        reportCampaignDTO.setResultCampaign(getInsightCampaign.optInt("resultInsigth", 0));
                        reportCampaignDTO.setImpressions(getInsightCampaign.optInt("impressions", 0));
                        reportCampaignDTO.setInvestment(getInsightCampaign.optDouble("spend", 0.0));
                        reportCampaignDTO.setCpc(getInsightCampaign.optDouble("cpc", 0.0));
                        reportCampaignDTO.setCpr(getInsightCampaign.optDouble("cprValue", 0.0));
                        reportCampaignDTO.setCtr(getInsightCampaign.optDouble("ctr", 0.0));
                        reportCampaignDTO.setEcpm(getInsightCampaign.optDouble("cpm", 0.0));
                        reportCampaignDTO.setClicks(getInsightCampaign.optInt("clicks", 0));
                    }

                    double profit = reportCampaignDTO.getRevenue() - reportCampaignDTO.getInvestment();
                    reportCampaignDTO.setProfit(profit);

                    double roi = 0.0;
                    if (reportCampaignDTO.getInvestment() > 0) {
                        roi = (reportCampaignDTO.getProfit() / reportCampaignDTO.getInvestment()) * 100.0;
                    }

                    reportCampaignDTO.setRoi(roi);
                    listCampaigns.add(reportCampaignDTO);
                    System.out.print("reportCampaignDTO: " + reportCampaignDTO + "\n");
                }
            }
        }

        return listCampaigns;
    }
}
