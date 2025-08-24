package com.twod.campaign.modules.meta.insight;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.twod.campaign.dto.InsightDTO;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class InsightsService {
    @Value("${facebook.api.accessToken}")
    private String accessToken;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    public InsightDTO getInsightCampaign(String campaignId) throws RuntimeException {
        String fieldsToQuery = "spend,impressions,clicks,cpc,ctr,cpm,cost_per_result,actions,action_values,conversion_values,date_start,date_stop";
        String urlBase = String.format(
                "https://graph.facebook.com/v23.0/%s/insights?fields=%s&access_token=%s",
                campaignId,
                fieldsToQuery,
                accessToken
        );

        ResponseEntity<String> response = restTemplate.getForEntity(urlBase, String.class);

        try {
            JSONObject json = new JSONObject(response.getBody());

            if (json.has("data")) {
                JSONArray data = json.getJSONArray("data");

                if (!data.isEmpty()) {
                    List<JSONObject> insights = new ArrayList<>();
                    for (int i = 0; i < data.length(); i++) {
                        insights.add(data.getJSONObject(i));
                    }

                    insights.sort((a, b) -> {
                        String dateA = a.optString("date_start", "");
                        String dateB = b.optString("date_start", "");
                        return dateB.compareTo(dateA);
                    });

                    JSONObject result = insights.getFirst();

                    InsightDTO insightDTO = new InsightDTO();
                    insightDTO.setCtr(new BigDecimal(result.optString("ctr", "0")));
                    insightDTO.setCpm(new BigDecimal(result.optString("cpm", "0")));
                    insightDTO.setSpend(new BigDecimal(result.optString("spend", "0")));
                    insightDTO.setCpc(new BigDecimal(result.optString("cpc", "0")));
                    insightDTO.setClicks(result.has("clicks") ? result.getLong("clicks") : 0L);
                    insightDTO.setImpressions(result.has("impressions") ? result.getLong("impressions") : 0L);
                    insightDTO.setDateStart(LocalDate.parse(result.optString("date_start", LocalDate.now().toString())));
                    insightDTO.setDateStop(LocalDate.parse(result.optString("date_stop", LocalDate.now().toString())));

                    JsonNode actionsNode = null;
                    if (result.optJSONArray("actions") != null) {
                        actionsNode = objectMapper.readTree(result.getJSONArray("actions").toString());
                    }
                    insightDTO.setActions(actionsNode);

                    List<BigDecimal> cprValues = new ArrayList<>();
                    JSONArray costPerResultArray = result.optJSONArray("cost_per_result");
                    if (costPerResultArray != null) {
                        for (int i = 0; i < costPerResultArray.length(); i++) {
                            JSONObject obj = costPerResultArray.optJSONObject(i);
                            if (obj != null && obj.has("values")) {
                                JSONArray valuesArray = obj.getJSONArray("values");
                                for (int j = 0; j < valuesArray.length(); j++) {
                                    JSONObject valueObj = valuesArray.getJSONObject(j);
                                    cprValues.add(BigDecimal.valueOf(valueObj.optDouble("value", 0.0)));
                                }
                            }
                        }
                    }
                    insightDTO.setCostPerResult(cprValues);

                    // Result insight (ações específicas)
                    List<Long> resultInsights = new ArrayList<>();
                    JSONArray actions = result.optJSONArray("actions");
                    if (actions != null) {
                        for (int i = 0; i < actions.length(); i++) {
                            JSONObject action = actions.optJSONObject(i);
                            if (action != null && "offsite_conversion.fb_pixel_custom".equals(action.optString("action_type"))) {
                                resultInsights.add(action.optLong("value", 0L));
                            }
                        }
                    }
                    insightDTO.setResultInsight(resultInsights);

                    // Viewability
                    double viewabilityValue = 0.0;
                    int impressions = result.optInt("impressions", 0);
                    int viewableImpressions = 0; // substitua pelo valor real se tiver
                    if (impressions > 0) {
                        viewabilityValue = (viewableImpressions * 100.0) / impressions;
                    }

                    insightDTO.setViewability(List.of(BigDecimal.valueOf(viewabilityValue)));

                    return insightDTO;

                }
            }

            return null;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao processar insights: " + e.getMessage(), e);
        }
    }
}
