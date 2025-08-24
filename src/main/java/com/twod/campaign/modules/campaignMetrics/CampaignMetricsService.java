package com.twod.campaign.modules.campaignMetrics;

import com.twod.campaign.dto.CampaignMetricsDTO;
import com.twod.campaign.modules.google.GAMListCampaign;
import com.twod.campaign.modules.meta.metaMetrics.MetaMetricsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.rmi.RemoteException;
import java.util.ArrayList;
import java.util.List;

@Service
public class CampaignMetricsService {
    @Autowired
    private MetaMetricsService metaMetricsService;

    @Autowired
    private GAMListCampaign googleService;

    public List<CampaignMetricsDTO> list() throws RemoteException {
       // List<CampaignMetricsDTO> gam = googleService.getCampaigns();
        List<CampaignMetricsDTO> fb = metaMetricsService.getCampaigns();
        List<CampaignMetricsDTO> list = new ArrayList<>();

        //list.addAll(gam);
        list.addAll(fb);

        return list;
    }
}
