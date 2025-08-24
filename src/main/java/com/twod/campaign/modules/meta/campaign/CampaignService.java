package com.twod.campaign.modules.meta.campaign;

import com.twod.campaign.dto.CampaignDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;
import org.json.JSONArray;
import org.json.JSONObject;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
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

    public List<CampaignDTO> getCampaigns() {
        String fields = "id,name,status,objective,effective_status,account_id,daily_budget,lifetime_budget,start_time,stop_time";
        String urlBase = apiUrl + "/" + siglaAccount + accountId + "/campaigns";

        String url = UriComponentsBuilder
                .fromHttpUrl(urlBase)
                .queryParam("access_token", accessToken)
                .queryParam("fields", fields)
                .toUriString();

        String response = restTemplate.getForObject(url, String.class);
        JSONObject json = new JSONObject(response);

        List<CampaignDTO> campaigns = new ArrayList<>();
        if (json.has("data")) {
            JSONArray data = json.getJSONArray("data");
            for (int i = 0; i < data.length(); i++) {
                JSONObject obj = data.getJSONObject(i);
                CampaignDTO campaignDTO = new CampaignDTO();

                String startTimeStr = (String) obj.get("start_time");
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ssZ");
                OffsetDateTime odt = OffsetDateTime.parse(startTimeStr, formatter);

                LocalDateTime startTime = odt.toLocalDateTime();
                campaignDTO.setIdCampaign(obj.get("id").toString());
                campaignDTO.setStartTime(startTime);
                campaignDTO.setIdAccount(obj.get("account_id").toString());
                campaignDTO.setName(obj.get("name").toString());
                campaignDTO.setStatus(obj.get("status").toString());
                campaignDTO.setObjective(obj.get("objective").toString());
                campaignDTO.setEffectiveStatus(obj.get("effective_status").toString());

                campaigns.add(campaignDTO);
            }
        }

        return campaigns;
    }
}

