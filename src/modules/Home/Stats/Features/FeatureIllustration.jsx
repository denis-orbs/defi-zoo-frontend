import { IntroductionIllustration } from './IntroductionIllustration'
import { ProjectCore } from './ProjectCore'
import { StakeAndEarn } from './StakeAndEarn'

export function FeatureIllustration({ feature, className }) {
  const featureIllustrations = {
    introduction: <IntroductionIllustration />,
    stake_and_earn: <StakeAndEarn />,
    project_core: <ProjectCore />,
  }

  const featureIllustration = featureIllustrations[feature]

  return <div className={className}>{featureIllustration}</div>
}
