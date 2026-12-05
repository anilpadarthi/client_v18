import { NavItem } from "../nav-item/nav-item";


export const AdminItems: NavItem[] = [

  // {
  //   displayName: 'Dashboards',
  //   iconName: 'home',
  //   route: '',
  //   children: [
  //     {
  //       displayName: 'Main',
  //       iconName: 'arrow_right',
  //       route: 'dashboard/main',
  //     },
  //     {
  //       displayName: 'Analytics',
  //       iconName: 'arrow_right',
  //       route: 'dashboard/analytics',
  //     },
  //   ],
  // },
  {
    displayName: 'Dashboard',
    iconName: 'bi-grid-1x2-fill',
    route: 'dashboard/main',
  },
  {
    displayName: 'Allocate',
    iconName: 'bi-diagram-3',
    route: '',
    children: [
      {
        displayName: 'Allocate Areas',
        iconName: 'bi-arrow-right',
        route: 'allocatearea',
      },
      {
        displayName: 'Allocate Agents',
        iconName: 'bi-arrow-right',
        route: 'allocateagent',
      },
    ],
  },
  {
    displayName: 'Setup',
    iconName: 'bi-gear',
    route: '',
    children: [
      {
        displayName: 'User',
        iconName: 'bi-arrow-right',
        route: 'users',
      },
      {
        displayName: 'Area',
        iconName: 'bi-arrow-right',
        route: 'areas',
      },
      {
        displayName: 'Shop',
        iconName: 'bi-arrow-right',
        route: 'shops',
      },
      {
        displayName: 'Network',
        iconName: 'bi-arrow-right',
        route: 'networks',
      },
      {
        displayName: 'Supplier',
        iconName: 'bi-arrow-right',
        route: 'suppliers',
      },
      {
        displayName: 'Category',
        iconName: 'bi-arrow-right',
        route: 'categories',
      },
      {
        displayName: 'Sub-Category',
        iconName: 'bi-arrow-right',
        route: 'sub-categories',
      },
      {
        displayName: 'Product',
        iconName: 'bi-arrow-right',
        route: 'products',
      },
      {
        displayName: 'Mix Match Group',
        iconName: 'bi-arrow-right',
        route: 'mix-match-groups',
      },
    ],
  },

  {
    displayName: 'Reports',
    iconName: 'bi-bar-chart',
    route: '',
    children: [
      {
        displayName: 'Monthly Activations',
        iconName: 'bi-arrow-right',
        route: 'report/monthly/activations',
      },
      {
        displayName: 'Analysis Report',
        iconName: 'bi-arrow-right',
        route: 'report/historical/activations',
      },
      {
        displayName: 'Instant Report',
        iconName: 'bi-arrow-right',
        route: 'report/instant-report',
      },
      {
        displayName: 'Network Report',
        iconName: 'bi-arrow-right',
        route: 'report/network-report',
      },
      {
        displayName: 'Sim Allocations',
        iconName: 'bi-arrow-right',
        route: 'report/simallocation-report',
      },
      {
        displayName: 'KPI Targets',
        iconName: 'bi-arrow-right',
        route: 'report/kpi-target',
      },
      {
        displayName: 'Area Commissions',
        iconName: 'bi-arrow-right',
        route: 'report/area-commissions',
      },
      {
        displayName: 'Monthly Accessories Report',
        iconName: 'bi-arrow-right',
        route: 'report/monthly-accessories-report',
      },
      {
        displayName: 'Accessories Commission Percent',
        iconName: 'bi-arrow-right',
        route: 'report/monthly-accessories-commision-percent-report',
      },
      {
        displayName: 'Daily Reports',
        iconName: 'bi-arrow-right',
        route: 'report/daily-report',
      },
      {
        displayName: 'Track Reports',
        iconName: 'bi-arrow-right',
        route: 'report/track',
      },
      {
        displayName: 'Message Center',
        iconName: 'bi-arrow-right',
        route: 'report/message-center',
      },
    ],
  },


  {
    displayName: 'Management',
    iconName: 'bi-people',
    route: '',
    children: [
      {
        displayName: 'Payslip',
        iconName: 'bi-arrow-right',
        route: 'management/payslip',
      },
      {
        displayName: 'Uploads',
        iconName: 'bi-arrow-right',
        route: 'management/bulk-upload',
      },
      {
        displayName: 'WhatsApp Reports',
        iconName: 'bi-arrow-right',
        route: 'management/whatsapp',
      },
      {
        displayName: 'Commission Statements',
        iconName: 'bi-arrow-right',
        route: 'report/commission-statement',
      },
      {
        displayName: 'Supplier Report',
        iconName: 'bi-arrow-right',
        route: 'management/supplier-report',
      },
      {
        displayName: 'Low Stock Report',
        iconName: 'bi-arrow-right',
        route: 'management/low-stock-report',
      },
      // {
      //   displayName: 'Agreement Requests',
      //   iconName: 'arrow_right',
      //   route: 'management/agreement-requests',
      // },
      // {
      //   displayName: 'Commission Tier Requests',
      //   iconName: 'arrow_right',
      //   route: 'management/commission-tier-requests',
      // },
      // {
      //   displayName: 'Attendance',
      //   iconName: 'arrow_right',
      //   route: 'management/attendance-report',
      // },
      // {
      //   displayName: 'Expenses',
      //   iconName: 'arrow_right',
      //   route: 'management/expenses',
      // },
      {
        displayName: 'Commission Cheque Withdraw',
        iconName: 'arrow_right',
        route: 'management/commission-cheque-withdraw',
      },
      {
        displayName: 'Outstanding Report',
        iconName: 'arrow_right',
        route: 'management/accessories-outstanding-report',
      },
      {
        displayName: 'Download Reports',
        iconName: 'arrow_right',
        route: 'management/download-reports',
      },
      {
        displayName: 'Configuration',
        iconName: 'arrow_right',
        route: 'management/configuration',
      },
      {
        displayName: 'Commission Cheque Status',
        iconName: 'arrow_right',
        route: 'commission-cheque-status',
      },
      {
        displayName: 'Invoices',
        iconName: 'arrow_right',
        route: 'invoice/list',
      },
    ],
  },


  {
    displayName: 'Accessories',
    iconName: 'bi-box-seam',
    route: '',
    children: [
      {
        displayName: 'Sales',
        iconName: 'arrow_right',
        route: 'accessories/sales',
      },
      {
        displayName: 'Open Accessories',
        iconName: 'arrow_right',
        route: 'accessories/list',
        target: '_blank',
      },
    ],
  },
  {
    displayName: 'Sim Info',
    iconName: 'bi-sim',
    route: 'imei/search',
  },
  {
    displayName: 'On-Field',
    iconName: 'bi-geo-alt',
    route: 'onfield',
  },

  {
    displayName: 'Commission Requests',
    iconName: 'bi-cash-coin',
    route: 'commission-requests',
  },

  {
    displayName: 'Change Password',
    iconName: 'bi-lock',
    route: 'change-password',
  },
  // {
  //   displayName: 'Chat',
  //   iconName: 'sms',
  //   route: 'chat',
  // },



  // {
  //   displayName: 'Edit Profile',
  //   iconName: 'account_circle',
  //   route: 'profile/edit',
  // },


];


