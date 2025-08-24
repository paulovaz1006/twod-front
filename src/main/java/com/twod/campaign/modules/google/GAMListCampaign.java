package com.twod.campaign.modules.google;

import com.google.api.ads.admanager.axis.v202505.Order;
import com.google.api.ads.admanager.axis.v202505.LineItem;

import com.twod.campaign.dto.CampaignMetricsDTO;
import com.twod.campaign.modules.google.lineItems.LineItemService;
import com.twod.campaign.modules.google.order.OrderService;
import com.twod.campaign.modules.google.report.GAMReportService;
import com.twod.campaign.modules.google.user.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.rmi.RemoteException;
import java.util.ArrayList;
import java.util.List;

@Service
public class GAMListCampaign {
    @Autowired
    private LineItemService lineItemService;

    @Autowired
    private GAMReportService reportService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private UserService userService;

    public List<CampaignMetricsDTO> getCampaigns() {
        try {
            List<LineItem> lineItems = lineItemService.getAllLineItems();
            List<CampaignMetricsDTO> result = new ArrayList<>();

            for (LineItem lineItem : lineItems) {
                if(lineItem.getStatus().toString().equals("DELIVERING")) {
                    LineItem li = lineItem;
                    Long id = li.getId();

                    Order orderCampaign = orderService.getOrderById(li.getOrderId().toString());
                    String managerName = userService.getManagerNameByTraffickerId(orderCampaign.getTraffickerId().toString());
                    Object getReportByCampaign = reportService.getReportInfoByCampaign(li.getOrderId());

                    CampaignMetricsDTO campaignMetricsDTO = new CampaignMetricsDTO();
                    String project = lineItem.getOrderName();
                    Integer impressions = Math.toIntExact(li.getStats().getImpressionsDelivered());
                    Integer clicks = Math.toIntExact(li.getStats().getClicksDelivered());
                    Double investment = 0.0;
                    Double revenue = li.getCostPerUnit().getMicroAmount() / 1_000_000.0 * impressions;
                    Double cpc = clicks != 0 ? revenue / clicks : 0.0;
                    Double cpr = impressions != 0 ? revenue / impressions : 0.0;
                    Double ctr = impressions != 0 ? clicks.doubleValue() / impressions : 0.0;
                    Double ecpm = impressions != 0 ? revenue / impressions * 1000 : 0.0;
                    Double viewability = impressions != 0 ? li.getStats().getViewableImpressionsDelivered() / (double) impressions : 0.0;
                    Double profit = revenue - investment;
                    Double roi = profit / investment * 100;
                    String origin = "GAM";
                    String actions = "Não definida";

                    campaignMetricsDTO.setIdCampaign(id.toString());
                    campaignMetricsDTO.setProject(project);
                    campaignMetricsDTO.setImpressions(impressions);
                    campaignMetricsDTO.setClicks(clicks);
                    campaignMetricsDTO.setInvestment(investment);
                    campaignMetricsDTO.setRevenue(revenue);
                    campaignMetricsDTO.setCpc(cpc);
                    campaignMetricsDTO.setCpr(cpr);
                    campaignMetricsDTO.setCtr(ctr);
                    campaignMetricsDTO.setEcpm(ecpm);
                    campaignMetricsDTO.setViewability(viewability);
                    campaignMetricsDTO.setProfit(profit);
                    campaignMetricsDTO.setRoi(roi);
                    campaignMetricsDTO.setOrigin(origin);
                    campaignMetricsDTO.setActions(actions);

                    campaignMetricsDTO.setManager(managerName);

                    result.add(campaignMetricsDTO);
                }
            }

            return result;
        } catch (RemoteException e) {
            System.err.printf("Request failed unexpectedly due to RemoteException: %s%n", e);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        return null;
    }
}
