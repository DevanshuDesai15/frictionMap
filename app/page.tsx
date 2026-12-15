import Home from './home';
import {library} from '@/lib/library';
export default async function Page(){
 return <Home processes={await library()}/>;
}
