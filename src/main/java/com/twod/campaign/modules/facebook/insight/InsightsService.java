package com.twod.campaign.modules.facebook.insight;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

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

    public JSONObject getInsightCampaign(String campaignId) throws RuntimeException {
        String fieldsToQuery = "spend,impressions,clicks,cpc,ctr,cpm,cost_per_result,actions,action_values,conversion_values";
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
                        String dateA = a.optString("start_time", "");
                        String dateB = b.optString("start_time", "");
                        return dateB.compareTo(dateA);
                    });

                    JSONObject result = insights.getFirst();

                    double cprValue = 0.0;

                    JSONArray costPerResultArray = result.optJSONArray("cost_per_result");
                    if (costPerResultArray != null && !costPerResultArray.isEmpty()) {
                        JSONObject firstCostPerResult = costPerResultArray.optJSONObject(0);
                        if (firstCostPerResult != null) {
                            JSONArray valuesArray = firstCostPerResult.optJSONArray("values");
                            if (valuesArray != null && !valuesArray.isEmpty()) {
                                JSONObject valueObj = valuesArray.optJSONObject(0);
                                if (valueObj != null) {
                                    cprValue = valueObj.optDouble("value", 0.0);
                                    result.append("cprValue", cprValue);
                                }
                            }
                        }
                    }

                    int resultInsigth = 0;
                    JSONArray actions = result.optJSONArray("actions");
                    if (actions != null) {
                        for (int i = 0; i < actions.length(); i++) {
                            JSONObject action = actions.optJSONObject(i);
                            if (action != null && "offsite_conversion.fb_pixel_custom".equals(action.optString("action_type"))) {
                                resultInsigth = action.optInt("value", 0);
                                result.append("resultInsigth", resultInsigth);
                                break;
                            }
                        }
                    }

                    double viewability = 0.0;
                    int impressions = result.optInt("impressions", 0);
                    int viewableImpressions = result.optInt("viewable_impressions", 0);
                    if (impressions > 0) {
                        viewability = (viewableImpressions * 100.0) / impressions;
                        result.append("viewability", viewability);
                    }

                    return result;
                }
            }

            return null;
        } catch (Exception e) {
            throw new RuntimeException();
        }
    }
}
