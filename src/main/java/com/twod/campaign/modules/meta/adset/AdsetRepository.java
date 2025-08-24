package com.twod.campaign.modules.meta.adset;

import com.twod.campaign.entity.AdsetEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdsetRepository extends JpaRepository<AdsetEntity, Long> {}
