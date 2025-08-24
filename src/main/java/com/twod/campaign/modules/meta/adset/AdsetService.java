package com.twod.campaign.modules.meta.adset;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.twod.campaign.dto.AdsetDTO;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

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

    public AdsetDTO getAdSetsCampaign(String campaignId) {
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
                    List<AdsetDTO> adSets = new ArrayList<>();
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ssZ", Locale.US);

                    for (int i = 0; i < data.length(); i++) {
                        AdsetDTO adsetDTO = new AdsetDTO();
                        JSONObject infoAdSets = data.getJSONObject(i);

                        adsetDTO.setIdAdset(infoAdSets.get("id").toString());
                        adsetDTO.setLifetimeBudget(Double.valueOf(infoAdSets.get("lifetime_budget").toString()));
                        adsetDTO.setName(infoAdSets.get("name").toString());
                        adsetDTO.setDailyBudget(Double.valueOf(infoAdSets.get("daily_budget").toString()));
                        adsetDTO.setStatus(infoAdSets.get("status").toString());

                        // Conversão para LocalDateTime
                        if (infoAdSets.has("start_time")) {
                            String startTimeStr = infoAdSets.getString("start_time");
                            adsetDTO.setStartTime(LocalDateTime.parse(startTimeStr, formatter));
                        }
                        if (infoAdSets.has("end_time")) {
                            String endTimeStr = infoAdSets.getString("end_time");
                            adsetDTO.setEndTime(LocalDateTime.parse(endTimeStr, formatter));
                        }

                        adSets.add(adsetDTO);
                    }

                    // Ordena pelo startTime (mais recente primeiro)
                    adSets.sort((a, b) -> b.getStartTime().compareTo(a.getStartTime()));

                    return adSets.get(0);
                }
            }

            return null;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao processar resposta dos ad sets", e);
        }
    }
}
