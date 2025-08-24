package com.twod.campaign.modules.meta.ads;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.twod.campaign.dto.AdsDTO;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;

@Service
public class AdsService {
    @Value("${facebook.api.accessToken}")
    private String accessToken;

    @Value("${facebook.api.apiUrl}")
    private String apiUrl;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    public AdsDTO getAdsCampaign(String campaignId) {
        URI urlBase = UriComponentsBuilder.fromHttpUrl(apiUrl + "/" + campaignId + "/ads")
                .queryParam("fields", "id,name,status,adset_id")
                .queryParam("limit", 1)
                .queryParam("sort", "created_time_descending")
                .build()
                .encode()
                .toUri();
        String url = UriComponentsBuilder
            .fromHttpUrl(urlBase.toString())
            .queryParam("access_token", accessToken)
            .toUriString();
        String response = restTemplate.getForObject(url, String.class);
        JSONObject json = new JSONObject(response);

        if (json.has("data")) {
            JSONArray data = json.getJSONArray("data");
            if (!data.isEmpty()) {
                JSONObject firstAd = data.getJSONObject(0);
                AdsDTO adsDTO = new AdsDTO();

                adsDTO.setName(firstAd.get("name").toString());
                adsDTO.setIdAdset(firstAd.get("adset_id").toString());
                adsDTO.setIdAds(firstAd.get("id").toString());
                adsDTO.setStatus(firstAd.get("status").toString());

                return adsDTO;
            }
        }

        return null;
    }
}
