package com.github.akisougetsu.status.pluginstatuspanel;

import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.ServerResponse;
import reactor.core.publisher.Mono;
import run.halo.app.core.extension.endpoint.CustomEndpoint;
import run.halo.app.extension.GroupVersion;
import run.halo.app.plugin.ReactiveSettingFetcher;

import java.lang.management.ManagementFactory;
import java.util.Map;

import static org.springframework.web.reactive.function.server.RequestPredicates.accept;
import static org.springframework.web.reactive.function.server.RouterFunctions.route;
import static org.springframework.http.MediaType.APPLICATION_JSON;

@Component
public class MetricsEndpoint implements CustomEndpoint {

    private final ReactiveSettingFetcher settingFetcher;

    public MetricsEndpoint(ReactiveSettingFetcher settingFetcher) {
        this.settingFetcher = settingFetcher;
    }

    @Override
    public RouterFunction<ServerResponse> endpoint() {
        return route()
            .GET("/pid", accept(APPLICATION_JSON), this::getPid)
            .build();
    }

    private Mono<ServerResponse> getPid(org.springframework.web.reactive.function.server.ServerRequest request) {
        return settingFetcher.getSettingValue("basic")
            .flatMap(jsonNode -> {
                boolean showPid = jsonNode != null && jsonNode.has("showPid") && jsonNode.get("showPid").asBoolean();
                if (showPid) {
                    String pid = ManagementFactory.getRuntimeMXBean().getName().split("@")[0];
                    return ServerResponse.ok().bodyValue(Map.of("pid", pid));
                } else {
                    return ServerResponse.ok().bodyValue(Map.of("pid", "******"));
                }
            })
            .switchIfEmpty(ServerResponse.ok().bodyValue(Map.of("pid", "******")));
    }

    @Override
    public GroupVersion groupVersion() {
        return new GroupVersion("console.api.plugin-status-panel.halo.run", "v1alpha1");
    }
}
