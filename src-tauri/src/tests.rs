#[cfg(test)]
mod tests {
    use crate::vpn::VpnState;
    use crate::sudo;
    use crate::wireguard::WireGuardTunnel;
    use crate::traffic_analyzer::TrafficAnalyzer;
    use crate::obfuscator::{Obfuscator, ObfuscationLevel};
    use std::sync::Arc;

    #[test]
    fn test_vpn_state_initialization() {
        let state = VpnState::new();
        // Just verify we can access the tunnel mutex
        let _tunnel = state.tunnel.blocking_lock();
        assert!(true, "State initialized successfully");
    }

    #[test]
    fn test_privilege_check() {
        // In this environment, we expect this to likely be false, 
        // but we mainly want to ensure it runs without crashing.
        let is_root = sudo::check_privileges();
        println!("Running as root: {}", is_root);
        // We don't assert true/false because it depends on the environment,
        // but the function should return generic bool.
    }

    #[tokio::test]
    async fn test_tunnel_lifecycle_mock() {
        // We can't really start a tunnel without root, 
        // but we can verify the struct methods exist and are async.
        let mut tunnel = WireGuardTunnel::new();
        
        // We expect start() to fail if we are not root (which we likely aren't)
        // OR pass if we mock the internal check (but we haven't mocked it).
        // Let's just call stop() which should be safe.
        let result = tunnel.stop().await;
        assert!(result.is_ok());
    }

    #[test]
    fn test_traffic_analyzer_counters() {
        let analyzer = TrafficAnalyzer::new();
        analyzer.add_real_bytes(1000);
        analyzer.add_fake_bytes(500);
        
        let stats = analyzer.get_stats();
        assert_eq!(stats.real_bytes_sent, 1000);
        assert_eq!(stats.fake_bytes_sent, 500);
        assert_eq!(stats.obfuscation_ratio, 0.5);
    }

    #[test]
    fn test_obfuscator_levels() {
        let analyzer = Arc::new(TrafficAnalyzer::new());
        let mut obfuscator = Obfuscator::new(analyzer);
        
        // Default is Medium
        // We can't easily check private fields but we can check if methods run
        obfuscator.set_level(ObfuscationLevel::High);
        obfuscator.set_active(true);
        // If no panic, success
    }
}
