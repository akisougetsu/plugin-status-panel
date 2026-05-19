import { definePlugin } from '@halo-dev/ui-shared'
import { IconPlug } from '@halo-dev/components'
import { markRaw } from 'vue'

export default definePlugin({
  components: {},
  routes: [
    {
      parentName: 'OverviewRoot',
      route: {
        path: '/metrics',
        name: 'Metrics',
        component: () => import('./views/MetricsView.vue'),
        meta: {
          title: '系统状态',
          menu: {
            name: '系统状态',
            icon: markRaw(IconPlug),
            priority: 1,
          },
        },
      },
    },
  ],
  extensionPoints: {},
})
