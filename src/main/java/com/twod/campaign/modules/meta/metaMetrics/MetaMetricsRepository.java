package com.twod.campaign.modules.meta.metaMetrics;

import com.twod.campaign.entity.CampaignMetricsEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface MetaMetricsRepository extends JpaRepository<CampaignMetricsEntity, Long> {}
