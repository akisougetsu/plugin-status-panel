package com.github.akisougetsu.status.pluginstatuspanel;

import org.springframework.stereotype.Component;
import run.halo.app.plugin.BasePlugin;
import run.halo.app.plugin.PluginContext;

@Component
public class PluginStatusPanelPlugin extends BasePlugin {

    public PluginStatusPanelPlugin(PluginContext pluginContext) {
        super(pluginContext);
    }

    @Override
    public void start() {
    }

    @Override
    public void stop() {
    }
}
