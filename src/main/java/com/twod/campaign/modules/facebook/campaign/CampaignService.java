package com.twod.campaign.modules.facebook.campaign;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;
import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

@Service
public class CampaignService {
    @Value("${facebook.api.accessToken}")
    private String accessToken;

    @Value("${facebook.api.accountId}")
    private String accountId;

    @Value("${facebook.api.apiUrl}")
    private String apiUrl;

    @Value("${facebook.api.siglaAccount}")
    private String siglaAccount;

    private final RestTemplate restTemplate = new RestTemplate();

    public List<JSONObject> getCampaigns() {
        String fields = "id,name,status,objective,effective_status,account_id,daily_budget,lifetime_budget,start_time,stop_time";
        String urlBase = apiUrl + "/" + siglaAccount + accountId + "/campaigns";

        String url = UriComponentsBuilder
                .fromHttpUrl(urlBase)
                .queryParam("access_token", accessToken)
                .queryParam("fields", fields)
                .toUriString();

        String response = restTemplate.getForObject(url, String.class);
        JSONObject json = new JSONObject(response);

        List<JSONObject> campaigns = new ArrayList<>();
        if (json.has("data")) {
            JSONArray data = json.getJSONArray("data");
            for (int i = 0; i < data.length(); i++) {
                campaigns.add(data.getJSONObject(i));
            }
        }

        return campaigns;
    }
}

