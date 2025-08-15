package com.twod.campaign.modules.facebook.adset;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import org.springframework.http.ResponseEntity;

import java.util.ArrayList;
import java.util.List;

@Service
public class AdsetService {
    @Value("${facebook.api.accessToken}")
    private String accessToken;

    @Value("${facebook.api.apiUrl}")
    private String apiUrl;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    public JSONObject getAdSetsCampaign(String campaignId) {
        String urlBase = String.format(
                "https://graph.facebook.com/v23.0/%s/adsets?access_token=%s&fields=id,name,status,start_time,end_time,daily_budget,lifetime_budget",
                campaignId, accessToken
        );

        ResponseEntity<String> response = restTemplate.getForEntity(urlBase, String.class);

        try {
            JSONObject json = new JSONObject(response.getBody());

            if (json.has("data")) {
                JSONArray data = json.getJSONArray("data");

                if (!data.isEmpty()) {
                    List<JSONObject> adSets = new ArrayList<>();
                    for (int i = 0; i < data.length(); i++) {
                        adSets.add(data.getJSONObject(i));
                    }

                    adSets.sort((a, b) -> {
                        String dateA = a.optString("start_time", "");
                        String dateB = b.optString("start_time", "");
                        return dateB.compareTo(dateA);
                    });

                    return adSets.get(0);
                }
            }

            return null;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao processar resposta dos ad sets", e);
        }
    }
}
