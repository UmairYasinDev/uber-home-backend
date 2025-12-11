import { DataSource } from 'typeorm';
import { Plan } from '../../modules/subscriptions/entities/plan.entity';
import { SubscriptionDuration } from '../../common/constants/subscription-duration.enum';

export const seedPlans = async (dataSource: DataSource) => {
  const planRepo = dataSource.getRepository(Plan);

  console.log('Seeding Subscription Plans...');

  const plans = [
    {
      name: 'Basic',
      price: 29.00,
      duration: SubscriptionDuration.MONTHLY,
      features: ['Up to 50 members', 'Basic Reporting', 'Email Support'],
      isActive: true,
    },
    {
      name: 'Premium',
      price: 99.00,
      duration: SubscriptionDuration.MONTHLY,
      features: ['Up to 200 members', 'Advanced Reporting', 'Priority Support', 'Custom Branding'],
      isActive: true,
    },
    {
      name: 'Enterprise',
      price: 299.00,
      duration: SubscriptionDuration.MONTHLY,
      features: ['Unlimited members', 'API Access', 'Dedicated Account Manager', 'White Labeling'],
      isActive: true,
    },
  ];

  for (const planData of plans) {
    const existingPlan = await planRepo.findOne({ where: { name: planData.name, duration: planData.duration } });
    if (!existingPlan) {
      const plan = planRepo.create(planData);
      await planRepo.save(plan);
      console.log(`Plan created: ${plan.name} (${plan.duration})`);
    } else {
      console.log(`Plan already exists: ${existingPlan.name}`);
    }
  }
};
