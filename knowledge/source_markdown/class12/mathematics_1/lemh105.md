

<!-- Start of picture text -->
104  MATHEMATICS<br><!-- End of picture text -->





<!-- Start of picture text -->
5<br><!-- End of picture text -->



<!-- Start of picture text -->
CONTINUITY AND<br>DIFFERENTIABILITY<br><!-- End of picture text -->

v<sup>**_The whole of science is nothing more than a refinement_**</sup> **_of everyday thinking._ ” —** **_ALBERT EINSTEIN_** v 

# **5.1  Introduction** 

This chapter is essentially a continuation of our study of differentiation of functions in Class XI. We had learnt to differentiate certain functions like polynomial functions and trigonometric functions. In this chapter, we introduce the very important concepts of continuity, differentiability and relations between them. We will also learn differentiation of inverse trigonometric functions. Further, we introduce a new class of functions called exponential and logarithmic functions. These functions lead to powerful techniques of differentiation. We illustrate certain geometrically obvious conditions through differential calculus. In the process, we will learn some fundamental theorems in this area. 

# **5.2  Continuity** 



**Sir Issac Newton (1642-1727)** 

We start the section with two informal examples to get a feel of continuity. Consider the function 



This function is of course defined at every point of the real line. Graph of this function is given in the Fig 5.1. One can deduce from the graph that the value of the function at _nearby_ points on _x_ -axis remain _close_ to each other except at _x_ = 0. At the points near and to the left of 0, i.e., at points like – 0.1, – 0.01, – 0.001, the value of the function is 1. At the points near and to the right of 0, i.e., at points like 0.1, 0.01, 



**Fig 5.1** 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 105 

0.001, the value of the function is 2. Using the language of left and right hand limits, we may say that the left (respectively right) hand limit of _f_ at 0 is 1 (respectively 2). In particular the left and right hand limits do not coincide. We also observe that the value of the function at _x_ = 0 concides with the left hand limit. Note that when we try to draw the graph, we cannot draw it in one stroke, i.e., without lifting pen from the plane of the paper, we can not draw the graph of this function. In fact, we need to lift the pen when we come to 0 from left. This is one instance of function being not continuous at _x_ = 0. Now, consider the function defined as 



This function is also defined at every point. Left and the right hand limits at _x_ = 0 are both equal to 1. But the value of the function at _x_ = 0 equals 2 which does not coincide with the common value of the left and right hand limits. Again, we note that we cannot draw the graph of the function without lifting the pen. This is yet another instance of a function being not continuous at _x_ = 0. 

Naively, we may say that a function is continuous at a fixed point if we can draw the graph of the function _around_ that point without lifting the pen from the plane of the paper. 



<!-- Start of picture text -->
Fig 5.2<br><!-- End of picture text -->

Mathematically, it may be phrased precisely as follows: 

**Definition 1** Suppose _f_ is a real function on a subset of the real numbers and let _c_ be a point in the domain of _f_ . Then _f_ is continuous at _c_ if 



More elaborately, if the left hand limit, right hand limit and the value of the function at _x_ = _c_ exist and equal to each other, then _f_ is said to be continuous at _x_ = _c_ . Recall that if the right hand and left hand limits at _x_ = _c_ coincide, then we say that the common value is the limit of the function at _x_ = _c_ . Hence we may also rephrase  the definition of continuity as follows: _a function is continuous at x = c if the function is defined at x = c and if the value of the function at x = c equals the limit of the function at x = c._ If _f_ is not continuous at _c_ , we say _f_ is _discontinuous_ at _c_ and _c_ is called a _point of discontinuity_ of _f_ . 

Reprint 2026-27 

106 MATHEMATICS 

**Example 1** Check the continuity of the function _f_ given by _f_ ( _x_ ) = 2 _x_ + 3 at _x_ = 1. 

**Solution** First note that the function is defined at the given point _x_ = 1 and its value is 5. Then find the limit of the function at _x_ = 1. Clearly 



## Thus 



Hence, _f_ is continuous at _x_ = 1. 

**Example 2** Examine whether the function _f_ given by _f_ ( _x_ ) = _x_<sup>2</sup> is continuous at _x_ = 0. 

**Solution** First note that the function is defined at the given point _x_ = 0 and its value is 0. Then find the limit of the function at _x_ = 0. Clearly 

## Thus 



Hence, _f_ is continuous at _x_ = 0. 

**Example 3** Discuss the continuity of the function _f_ given by _f_ ( _x_ ) = | _x_ | at _x_ = 0. 

**Solution** By definition 



Clearly the function is defined at 0 and _f_ (0) = 0. Left hand limit of _f_ at 0 is 

_x_ lim → 0 − _f_ ( _x_ ) = _x_ lim (– → 0 − _x_ ) = 0 

Similarly, the right hand limit of _f_ at 0 is 



Thus, the left hand limit, right hand limit and the value of the function coincide at _x_ = 0. Hence, _f_ is continuous at _x_ = 0. 

**Example 4** Show that the function _f_ given by 



is not continuous at _x_ = 0. 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 107 

**Solution** The function is defined at _x_ = 0 and its value at _x_ = 0 is 1. When _x_ ≠ 0, the function is given by a polynomial. Hence, 



Since the limit of _f_ at _x_ = 0 does not coincide with _f_ (0), the function is not continuous at _x_ = 0. It may be noted that _x_ = 0 is the only point of discontinuity for this function. 

**Example 5** Check the points where the constant function _f_ ( _x_ ) = _k_ is continuous. 

**Solution** The function is defined at all real numbers and by definition, its value at any real number equals _k_ . Let _c_ be any real number. Then 



Since _f_ ( _c_ ) = _k_ =<sup>lim</sup> _x_ → _c_<sup>_f_(</sup><sup>_x_) for any real number</sup><sup>_c_, the function</sup><sup>_f_is continuous at</sup> every real number. 

**Example 6** Prove that the identity function on real numbers given by _f_ ( _x_ ) = _x_ is continuous at every real number. 

**Solution** The function is clearly defined at every point and _f_ ( _c_ ) = _c_ for every real number _c_ . Also, 



Thus, lim _x_ → _c_<sup>_f_(</sup><sup>_x_) =</sup><sup>_c_=</sup><sup>_f_(</sup><sup>_c_) and hence the function is continuous at every real number.</sup> 

Having defined continuity of a function at a given point, now we make a natural extension of this definition to discuss continuity of a function. 

**Definition 2** A real function _f_ is said to be continuous if it is continuous at every point in the domain of _f_ . 

This definition requires a bit of elaboration. Suppose _f_ is a function defined on a closed interval [ _a_ , _b_ ], then for _f_ to be continuous, it needs to be continuous at every point in [ _a_ , _b_ ] including the end points _a_ and _b_ . Continuity of _f_ at _a_ means 



and continuity of _f_ at _b_ means 



> _Observe that_ lim− (<sup>_x_</sup> ) _and_ lim+ (<sup>_x_</sup> ) _do not make sense. As a consequence x_ → _a_<sup>_f_</sup> _x_ → _b_<sup>_f_</sup> _of this definition, if f is defined only at one point, it is continuous there, i.e., if the domain of f is a singleton, f is a continuous function._ 

Reprint 2026-27 

108 MATHEMATICS 

**Example 7** Is the function defined by _f_ ( _x_ ) = | _x_ |, a continuous function? **Solution** We may rewrite _f_ as 



By Example 3, we know that _f_ is continuous at _x_ = 0. 

Let _c_ be a real number such that _c_ < 0. Then _f_ ( _c_ ) = – _c_ . Also 



Since lim _x_ → _c_<sup>_f_</sup> (<sup>_x_</sup> ) = _f_ ( _c_ ) , _f_ is continuous at all negative real numbers. 

Now, let _c_ be a real number such that _c_ > 0. Then _f_ ( _c_ ) = _c_ . Also 



Since lim _x_ → _c_<sup>_f_</sup> (<sup>_x_</sup> ) = _f_ ( _c_ ) , _f_ is continuous at all positive real numbers. Hence, _f_ is continuous at all points. 

**Example 8** Discuss the continuity of the function _f_ given by _f_ ( _x_ ) = _x_<sup>3</sup> + _x_<sup>2</sup> – 1. 

**Solution** Clearly _f_ is defined at every real number _c_ and its value at _c_ is _c_<sup>3</sup> + _c_<sup>2</sup> – 1. We also know that 



Thus lim _x_ → _c_<sup>_f_</sup> (<sup>_x_</sup> ) = _f_ ( _c_ ) , and hence _f_ is continuous at every real number. This means 

_f_ is a continuous function. 

1 **Example 9** Discuss the continuity of the function _f_ defined by _f_ ( _x_ ) =<sup>≠ 0.</sup> _x_<sup>,</sup><sup>_x_</sup> 

**Solution** Fix any non zero real number _c_ , we have 



1 Also, since for _c_ ≠ 0, _f_ ( _c_ ) = _c_ , we have lim _x_ → _c_<sup>_f_</sup> (<sup>_x_</sup> ) = _f_ ( _c_ ) and hence, _f_ is continuous 

at every point in the domain of _f_ . Thus _f_ is a continuous function. 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 109 

We take this opportunity to explain the concept of _infinity_ . This we do by analysing 1 the function _f_ ( _x_ ) = _x_<sup>near</sup><sup>_x_= 0. To carry out this analysis we follow the usual trick of</sup> finding the value of the function at real numbers _close_ to 0. Essentially we are trying to find the right hand limit of _f_ at 0. We tabulate this in the following (Table 5.1). 

**Table 5.1** 

|_x_|1|0.3|0.2|0.1 = 10<sup>–1</sup>|0.01 = 10<sup>–2</sup>|0.001 = 10<sup>–3</sup>|10<sup>–</sup><sup>_n_</sup>|
|---|---|---|---|---|---|---|---|
|_f_(_x_)|1|3.333...|5|10|100 = 10<sup>2</sup>|1000 = 10<sup>3</sup>|10<sup>_n_</sup>|



We observe that as _x_ gets closer to 0 from the right, the value of _f_ ( _x_ ) shoots up higher. This may be rephrased as: the value of _f_ ( _x_ ) may be made larger than any given number by choosing a positive real number _very close_ to 0. In symbols, we write 



(to be read as: the right hand limit of _f_ ( _x_ ) at 0 is plus infinity). We wish to emphasise that + ∞ is NOT a real number and hence the right hand limit of _f_ at 0 does not exist (as a real number). 

Similarly, the left hand limit of _f_ at 0 may be found. The following table is self explanatory. 

|_x_|– 1|– 0.3|– 0.2|**Table 5.2**<br>– 10<sup>–1</sup>|– 10<sup>–2</sup>|– 10<sup>–3</sup>|– 10<sup>–</sup><sup>_n_</sup>|
|---|---|---|---|---|---|---|---|
|_f_(_x_)|– 1|– 3.333...|<br>– 5|– 10|– 10<sup>2</sup>|– 10<sup>3</sup>|– 10<sup>_n_</sup>|



From the Table 5.2, we deduce that the value of _f_ ( _x_ ) may be made smaller than any given number by choosing a negative real number _very close_ to 0. In symbols, we write 



(to be read as: the left hand limit of _f_ ( _x_ ) at 0 is minus infinity). Again, we wish to emphasise that – ∞ is NOT a real number and hence the left hand limit of _f_ at 0 does not exist (as a real number). The graph of the reciprocal function given in Fig 5.3 is a geometric representation of the above mentioned facts. 

**Fig 5.3** 

Reprint 2026-27 

110 MATHEMATICS 

**Example 10** Discuss the continuity of the function _f_ defined by 



**Solution** The function _f_ is defined at all points of the real line. 

**Case 1** If _c_ < 1, then _f_ ( _c_ ) = _c_ + 2. Therefore, lim _f_ ( _x_ ) = lim( _x_ + 2) = _c_ + 2 _x_ → _c x_ → _c_ Thus, _f_ is continuous at all real numbers less than 1. **Case 2** If _c_ > 1, then _f_ ( _c_ ) = _c_ – 2. Therefore, 

lim _f_ ( _x_ ) = lim ( _x_ – 2) = _c_ – 2 = _f_ ( _c_ ) _x_ → _c x_ → _c_ 

Thus, _f_ is continuous at all points _x_ > 1. **Case 3** If _c_ = 1, then the left hand limit of _f_ at _x_ = 1 is 

_x_ lim→1– _f_ ( _x_ ) = _x_ lim (→1– _x_ + 2) = 1+ 2 = 3 

The right hand limit of _f_ at _x_ = 1 is 

_x_ lim → 1 + _f_ ( _x_ ) = _x_ lim ( → 1 + _x_ − 2) = 1 − 2 = − 1 

Since the left and right hand limits of _f_ at _x_ = 1 **Fig  5.4** do not coincide, _f_ is not continuous at _x_ = 1. Hence _x_ = 1 is the only point of discontinuity of _f_ . The graph of the function is given in Fig 5.4. 

**Example 11** Find all the points of discontinuity of the function _f_ defined by 



**Solution** As in the previous example we find that _f_ is continuous at all real numbers _x_ ≠ 1. The left hand limit of _f_ at _x_ = 1 is 

_x_ lim→1− _f_ ( _x_ ) = _x_ lim (→1– _x_ + 2) = 1+ 2 = 3 The right hand limit of _f_ at _x_ = 1 is _x_ lim → 1 + _f_ ( _x_ ) = _x_ lim ( → 1 + _x_ − 2) = 1 − 2 = − 1 

Since, the left and right hand limits of _f_ at _x_ = 1 do not coincide, _f_ is not continuous at _x_ = 1. Hence _x_ = 1 is the only point of discontinuity of _f_ . The graph of the function is given in the Fig 5.5. 

**Fig  5.5** 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 111 

**Example 12** Discuss the continuity of the function defined by 



**Solution** Observe that the function is defined at all real numbers except at 0. Domain of definition of this function is 

D1 ∪ D2 where  D1 = { _x_ ∈ **R** : _x_ < 0} and D2 = { _x_ ∈ **R** : _x_ > 0} **Case 1** If _c_ ∈ D1, then lim _f_ ( _x_ ) = lim ( _x_ + 2) _x_ → _c x_ → _c_ = _c_ + 2 = _f_ ( _c_ ) and hence _f_ is continuous in D1. 

**Case 2** If _c_ ∈ D2, then lim _f_ ( _x_ ) = lim ( _– x_ + 2) _x_ → _c x_ → _c_ = – _c_ + 2 = _f_ ( _c_ ) and hence _f_ is continuous in D2. Since _f_ is continuous at all points in the domain of _f_ , we deduce that _f_ is continuous. Graph of this function is given in the Fig 5.6. Note that to graph this function we need to lift the pen from the plane 



<!-- Start of picture text -->
Fig 5.6<br><!-- End of picture text -->

of the paper, but we need to do that only for those points where the function is not defined. 

**Example 13** Discuss the continuity of the function _f_ given by 



**Solution** Clearly the function is defined at every real number. Graph of the function is given in Fig 5.7. By inspection, it seems prudent to partition the domain of definition of _f_ into three disjoint subsets of the real line. 



**Case 1** At any point in D1, we have _f_ ( _x_ ) = _x_<sup>2</sup> and it is easy to see that it is continuous there (see Example 2). 

**Case 2** At any point in D3, we have _f_ ( _x_ ) = _x_ and it is easy to see that it is continuous there (see Example 6). 

Reprint 2026-27 

112 MATHEMATICS 

**Case 3** Now we analyse the function at _x_ = 0. The value of the function at 0 is _f_ (0) = 0. The left hand limit of _f_ at 0 is 



The right hand limit of _f_ at 0 is 



Thus lim _f_ ( _x_ ) = 0 = _f_ (0) and hence _f_ is continuous at 0. This means that _f_ is _x_ →0 continuous at every point in its domain and hence, _f_ is a continuous function. **Example 14** Show that every polynomial function is continuous. 

**Solution** Recall that a function _p_ is a polynomial function if it is defined by _p_ ( _x_ ) = _a_ 0 + _a_ 1 _x_ + ... + _an x_<sup>_n_</sup> for some natural number _n_ , _an_ ≠ 0 and _ai_ ∈ **R** . Clearly this function is defined for every real number. For a fixed real number _c_ , we have 



By definition, _p_ is continuous at _c_ . Since _c_ is any real number, _p_ is continuous at every real number and hence _p_ is a continuous function. 

**Example 15** Find all the points of discontinuity of the greatest integer function defined by _f_ ( _x_ ) = [ _x_ ], where [ _x_ ] denotes the greatest integer less than or equal to _x_ . 

**Solution** First observe that _f_ is defined for all real numbers. Graph of the function is given in Fig 5.8. From the graph it looks like that _f_ is discontinuous at every integral point. Below we explore, if this is true. 

**Fig 5.8** 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 113 

**Case 1** Let _c_ be a real number which is not equal to any integer. It is evident from the graph that for all real numbers _close_ to _c_ the value of the function is equal to [ _c_ ]; i.e., lim _f_ ( _x_ ) = lim [ _x_ ] = [ _c_ ] . Also _f_ ( _c_ ) = [ _c_ ] and hence the function is continuous at all real _x_ → _c x_ → _c_ numbers not equal to integers. 

**Case 2** Let _c_ be an integer. Then we can find a sufficiently small real number _r_ > 0 such that [ _c_ – _r_ ] = _c_ – 1 whereas [ _c_ + _r_ ] = _c_ . 

This, in terms of limits mean that 



Since these limits cannot be equal to each other for any _c_ , the function is discontinuous at every integral point. 

**_5.2.1  Algebra of continuous functions_** 

In the previous class, after having understood the concept of limits, we learnt some algebra of limits. Analogously, now we will study some algebra of continuous functions. Since continuity of a function at a point is entirely dictated by the limit of the function at that point, it is reasonable to expect results analogous to the case of limits. 

**Theorem 1** Suppose _f_ and _g_ be two real functions continuous at a real number _c_ . Then 



- (2) _f_ – _g_ is continuous at _x_ = _c_ . 

- (3) _f_ . _g_ is continuous at _x_ = _c_ . 



**Proof** We are investigating continuity of ( _f_ + _g_ ) at _x_ = _c_ . Clearly it is defined at _x_ = _c_ . We have 



Hence, _f_ + _g_ is continuous at _x_ = _c_ . 

Proofs for the remaining parts are similar and left as an exercise to the reader. 

Reprint 2026-27 

114 MATHEMATICS 

## **_Remarks_** 

- (i) As a special case of (3) above, if _f_ is a constant function, i.e., _f_ ( _x_ ) = λ for some real number λ, then the function (λ . _g_ ) defined by (λ . _g_ ) ( _x_ ) = λ . _g_ ( _x_ ) is also continuous. In particular if λ = – 1, the continuity of _f_ implies continuity of – _f_ . 



1 particular, the continuity of _g_ implies continuity of _g_<sup>.</sup> 

The above theorem can be exploited to generate many continuous functions. They also aid in deciding if certain functions are continuous or not. The following examples illustrate this: 

**Example 16** Prove that every rational function is continuous. 

**Solution** Recall that every rational function _f_ is given by 



where _p_ and _q_ are polynomial functions. The domain of _f_ is all real numbers except points at which _q_ is zero. Since polynomial functions are continuous (Example 14), _f_ is continuous by (4) of  Theorem 1. 

**Example 17** Discuss the continuity of sine function. 

**Solution** To see this we use the following facts 

lim sin _x_ = 0 _x_ →0 

We have not proved it, but is intuitively clear from the graph of sin _x_ near 0. 

Now, observe that _f_ ( _x_ ) = sin _x_ is defined for every real number. Let _c_ be a real number. Put _x_ = _c_ + _h_ . If _x_ → _c_ we know that _h_ → 0. Therefore 



Thus lim _x_ → _c_<sup>_f_(</sup><sup>_x_) =</sup><sup>_f_(</sup><sup>_c_) and hence</sup><sup>_f_is a continuous function.</sup> 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 115 

**_Remark_** A similar proof may be given for the continuity of cosine function. **Example 18** Prove that the function defined by _f_ ( _x_ ) = tan _x_ is a continuous function. 

sin _x_ **Solution** The function _f_ ( _x_ ) = tan _x_ = cos _x_<sup>. This is defined for all real numbers such</sup> 

π that cos _x_ ≠ 0, i.e., _x_ ≠ (2 _n_ +1) . We have just proved that both sine and cosine 2 functions are continuous. Thus tan _x_ being a quotient of two continuous functions is continuous wherever it is defined. 

An interesting fact is the behaviour of continuous functions with respect to composition of functions. Recall that if _f_ and _g_ are two real functions, then 



is defined whenever the range of _g_ is a subset of domain of _f_ . The following theorem (stated without proof) captures the continuity of composite functions. 

**Theorem 2** Suppose _f_ and _g_ are real valued functions such that ( _f_ o _g_ ) is defined at _c_ . If _g_ is continuous at _c_ and if _f_ is continuous at _g_ ( _c_ ), then ( _f_ o _g_ ) is continuous at _c_ . 

The following examples illustrate this theorem. 

**Example 19** Show that the function defined by _f_ ( _x_ ) = sin ( _x_<sup>2</sup> ) is a continuous function. 

**Solution** Observe that the function is defined for every real number. The function _f_ may be thought of as a composition _g_ o _h_ of the two functions _g_ and _h_ , where _g_ ( _x_ ) = sin _x_ and _h_ ( _x_ ) = _x_<sup>2</sup> . Since both _g_ and _h_ are continuous functions, by Theorem 2, it can be deduced that _f_ is a continuous function. 

**Example 20** Show that the function _f_ defined by 



where _x_ is any real number, is a continuous function. 

**Solution** Define _g_ by _g_ ( _x_ ) = 1 – _x_ + | _x_ | and _h by h_ ( _x_ ) = | _x_ | for all real _x_ . Then 





In Example 7, we have seen that _h_ is a continuous function. Hence _g_ being a sum of a polynomial function and the modulus function is continuous. But then _f_ being a composite of two continuous functions is continuous. 

Reprint 2026-27 

116 MATHEMATICS 

# **<mark>EXERCISE 5.1</mark>** 

**1.** Prove that the function _f_ ( _x_ ) = 5 _x_ – 3 is continuous at _x_ = 0, at _x_ = – 3 and at _x_ = 5. 

**2.** Examine the continuity of the function _f_ ( _x_ ) = 2 _x_<sup>2</sup> – 1 at _x_ = 3. 

**3.** Examine the following functions for continuity. 





**4.** Prove that the function _f_ ( _x_ ) = _x_<sup>_n_</sup> is continuous at _x_ = _n_ , where _n_ is a positive integer. 

**5.** Is the function _f_ defined by 



continuous at _x_ = 0? At _x_ = 1? At _x_ = 2? Find all points of discontinuity of _f_ , where _f_ is defined by 



**13.** Is the function defined by 



a continuous function? 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 117 

Discuss the continuity of the function _f_ , where _f_ is defined by 





**17.** Find the relationship between _a_ and _b_ so that the function _f_ defined by 



is continuous at _x_ = 3. 

**18.** For what value of λ is the function defined by 



continuous at _x_ = 0? What about continuity at _x_ = 1? 

**19.** Show that the function defined by _g_ ( _x_ ) = _x_ – [ _x_ ] is discontinuous at all integral points. Here [ _x_ ] denotes the greatest integer less than or equal to _x_ . 

**20.** Is the function defined by _f_ ( _x_ ) = _x_<sup>2</sup> – sin _x_ + 5 continuous at _x_ = π? 

**21.** Discuss the continuity of the following functions: 

(a) _f_ ( _x_ ) = sin _x_ + cos _x_ (b) _f_ ( _x_ ) = sin _x_ – cos _x_ 

   - (c) _f_ ( _x_ ) = sin _x_ . cos _x_ 

**22.** Discuss the continuity of the cosine, cosecant, secant and cotangent functions. **23.** Find all points of discontinuity of _f_ , where 



**24.** Determine if _f_ defined by 

is a continuous function? 

Reprint 2026-27 

### 118 MATHEMATICS 

**25.** Examine the continuity of _f_ , where _f_ is defined by 



Find the values of _k_ so that the function _f_ is continuous at the indicated point in Exercises 26 to 29. 



**30.** Find the values of _a_ and _b_ such that the function defined by 



is a continuous function. 

**31.** Show that the function defined by _f_ ( _x_ ) = cos ( _x_<sup>2</sup> ) is a continuous function. 

**32.** Show that the function defined by _f_ ( _x_ ) = |cos _x_ | is a continuous function. 

**33.** Examine that sin | _x_ | is a continuous function. 

**34.** Find all the points of discontinuity of _f_ defined by _f_ ( _x_ ) = | _x_ | – | _x_ + 1 |. 

# **5.3.  Differentiability** 

Recall the following facts from previous class. We had defined the derivative of a real function as follows: 

Suppose _f_ is a real function and _c_ is a point in its domain. The derivative of _f_ at _c_ is defined by 



Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 119 

_d_ provided this limit exists. Derivative of _f_ at _c_ is denoted by _f_ ′( _c_ ) or ( _f_ ( _x_ )) | _c_ . The _dx_ function defined by 



wherever the limit exists is defined to be the derivative of _f_ . The derivative of _f_ is 

_d dy_ denoted by _f_ ′ ( _x_ ) or _dx_ ( _f_ ( _x_ )) or if _y_ = _f_ ( _x_ ) by _dx_<sup>or</sup><sup>_y_′. The process of finding</sup> derivative of a function is called differentiation. We also use the phrase _differentiate f_ ( _x_ ) _with respect to x_ to mean _find f_ ′( _x_ ). 

The following rules were established as a part of algebra of derivatives: 

- (1) ( _u_ ± _v_ )′ = _u_ ′ ± _v_ ′ 

- (2) ( _uv_ )′ = _u_ ′ _v_ + _uv_ ′ (Leibnitz or product rule) 



The following table gives a list of derivatives of certain standard functions: 

|_f_(_x_)|_x_<sup>_n_</sup>|sin_x_|cos_x_|tan_x_|
|---|---|---|---|---|
|_f_′(_x_)|_nx_<sup>_n_ – 1</sup>|cos_x_|– sin_x_|sec<sup>2</sup> _x_|



Whenever we defined derivative, we had put a caution _provided the limit exists_ . Now the natural question is; what if it doesn’t? The question is quite pertinent and so is 

_<u>f</u>_ <u>(</u> _c_ + _h_ <u>)</u> − _<u>f</u>_ <u>(</u> _c_ <u>)</u> its answer. If lim does not exist, we say that _f_ is not differentiable at _c_ . _h_ →0 _h_ In other words, we say that a function _f_ is differentiable at a point _c_ in its domain if both _<u>f</u>_ <u>(</u> _c_ + _h_ <u>)</u> − _<u>f</u>_ <u>(</u> _c_ <u>)</u> _<u>f</u>_ <u>(</u> _c_ + _h_ <u>)</u> − _<u>f</u>_ <u>(</u> _c_ <u>)</u> _h_ lim→0– _h_ and _h_ lim→0+ _h_ are finite and equal. A function is said 

In other words, we say that a function _f_ is differentiable at a point _c_ in its domain if both 

to be differentiable in an interval [ _a_ , _b_ ] if it is differentiable at every point of [ _a_ , _b_ ]. As in case of continuity, at the end points _a_ and _b_ , we take the right hand limit and left hand limit, which are nothing but left hand derivative and right hand derivative of the function at _a_ and _b_ respectively. Similarly, a function is said to be differentiable in an interval ( _a_ , _b_ ) if it is differentiable at every point of ( _a_ , _b_ ). 

Reprint 2026-27 

120 MATHEMATICS 

**Theorem 3** If a function _f_ is differentiable at a point _c_ , then it is also continuous at that point. 

**Proof** Since _f_ is differentiable at _c_ , we have 



But for _x_ ≠ _c_ , we have 

Therefore 

or 

or 



Hence _f_ is continuous at _x_ = _c_ . 

**Corollary 1** Every differentiable function is continuous. 

We remark that the converse of the above statement is not true. Indeed we have seen that the function defined by _f_ ( _x_ ) = | _x_ | is a continuous function. Consider the left hand limit 

The right hand limit 



_<u>f</u>_ <u>(0</u> + _h_ <u>)</u> − _<u>f</u>_ <u>(0)</u> Since the above left and right hand limits at 0 are not equal, lim _h_ →0 _h_ 

does not exist and hence _f_ is not differentiable at 0. Thus _f_ is not a differentiable function. 

## **5.3.1** **_Derivatives of composite functions_** 

To study derivative of composite functions, we start with an illustrative example. Say, we want to find the derivative of _f_ , where 



Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 121 

One way is to expand (2 _x_ + 1)<sup>3</sup> using binomial theorem and find the derivative as a polynomial function as illustrated below. 





Now, observe that _f_ ( _x_ ) = ( _h_ o _g_ ) ( _x_ ) 

where _g_ ( _x_ ) = 2 _x_ + 1 and _h_ ( _x_ ) = _x_<sup>3</sup> . Put _t_ = _g_ ( _x_ ) = 2 _x_ + 1. Then _f_ ( _x_ ) = _h_ ( _t_ ) = _t_<sup>3</sup> . Thus 



The advantage with such observation is that it simplifies the calculation in finding the derivative of, say, (2 _x_ + 1)<sup>100</sup> . We may formalise this observation in the following theorem called the chain rule. 

**Theorem 4 (Chain Rule)** Let _f_ be a real valued function which is a composite of two 

_dt dv_ functions _u_ and _v_ ; i.e., _f_ = _v_ o _u_ . Suppose _t_ = _u_ ( _x_ ) and if both _dx_<sup>and</sup> _dt_<sup>exist, we have</sup> 



We skip the proof of this theorem. Chain rule may be extended as follows. Suppose _f_ is a real valued function which is a composite of three functions _u_ , _v_ and _w_ ; i.e., 

_f_ = ( _w_ o _u_ ) o _v_ . If _t_ = _v_ ( _x_ ) and _s_ = _u_ ( _t_ ), then 



provided all the derivatives in the statement exist. Reader is invited to formulate chain rule for composite of more functions. 

**Example 21** Find the derivative of the function given by _f_ ( _x_ ) = sin ( _x_<sup>2</sup> ). 

**Solution** Observe that the given function is a composite of two functions. Indeed, if _t_ = _u_ ( _x_ ) = _x_<sup>2</sup> and _v_ ( _t_ ) = sin _t_ , then 

_f_ ( _x_ ) = ( _v_ o _u_ ) ( _x_ ) = _v_ ( _u_ ( _x_ )) = _v_ ( _x_<sup>2</sup> ) = sin _x_<sup>2</sup> 

Reprint 2026-27 

122 MATHEMATICS 





It is normal practice to express the final result only in terms of _x_ . Thus 



# **EXERCISE 5.2** 

Differentiate the functions with respect to _x_ in Exercises 1 to 8. 

**1.** sin ( _x_<sup>2</sup> + 5) **2.** cos (sin _x_ ) **3.** sin ( _ax_ + _b_ ) sin ( _ax_ + _b_ <u>)</u> **4.** sec (tan ( _x_<sup>))</sup> **5.** cos ( _cx_ + _d_ ) **6.** cos _x_<sup>3</sup> . sin<sup>2</sup> ( _x_<sup>5</sup> ) **7.** 2 cot ( _x_ 2 ) **8.** cos( _x_ ) **9.** Prove that the function _f_ given by _f_ ( _x_ ) = | _x_ – 1|, _x_ ∈ **R** 

is not differentiable at _x_ = 1. 

**10.** Prove that the greatest integer function defined by 



is not differentiable at _x_ = 1 and _x_ = 2. 

## **5.3.2** **_Derivatives of implicit functions_** 

Until now we have been differentiating various functions given in the form _y_ = _f_ ( _x_ ). But it is not necessary that functions are always expressed in this form. For example, consider one of the following relationships between _x_ and _y_ : 



In the first case, we can _solve for y_ and rewrite the relationship as _y_ = _x_ – π. In the second case, it does not seem that there is an easy way to _solve for y_ . Nevertheless, there is no doubt about the dependence of _y_ on _x_ in either of the cases. When a relationship between _x_ and _y_ is expressed in a way that it is easy to _solve for y_ and write _y_ = _f_ ( _x_ ), we say that _y_ is given as an _explicit function_ of _x_ . In the latter case it 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 123 

is implicit that _y_ is a function of _x_ and we say that the relationship of the second type, above, gives function _implicitly_ . In this subsection, we learn to differentiate implicit functions. 



**Solution** One way is to solve for _y_ and rewrite the above as 

But then 



**Alternatively** , _directly_ differentiating the relationship w.r.t., _x_ , we have 



_d_ π Recall that means to differentiate the constant function taking value π _dx_ everywhere w.r.t., _x_ . Thus 



which implies that 



_dy_ **Example 23** Find , if _y_ + sin _y_ = cos _x_ . _dx_ 

**Solution** We differentiate the relationship directly with respect to _x_ , i.e., 



which implies using chain rule 





Reprint 2026-27 

124 MATHEMATICS 

## **5.3.3** **_Derivatives of inverse trigonometric functions_** 

We remark that inverse trigonometric functions are continuous functions, but we will not prove this. Now we use chain rule to find derivatives of these functions. 

**Example 24** Find the derivative of _f_ given by _f_ ( _x_ ) = sin<sup>–1</sup> _x_ assuming it exists. **Solution** Let _y_ = sin<sup>–1</sup> _x_ . Then, _x_ = sin _y_ . Differentiating both sides w.r.t. _x_ , we get 

which implies that 



Observe that this is defined only for cos _y_ ≠ 0, i.e., sin<sup>–1</sup> _x_ ≠ 



i.e., _x_ ∈ (– 1, 1). 

To make this result a bit more attractive, we carry out the following manipulation. Recall that for _x_ ∈ (– 1, 1), sin (sin<sup>–1</sup> _x_ ) = _x_ and hence 



Also, since _y_ ∈  − π , π  1 − _x_ 2  2 2 <sup>, cos</sup><sup>_y_is positive and hence cos</sup><sup>_y_=</sup> Thus, for _x_ ∈ (– 1, 1), _dy_ 1 1 = = _dx_ cos _y_ 1 − _x_ 2 



<!-- Start of picture text -->
f ( x )                    sin –1 x                       cos -1 x                    tan -1 x<br>1 − 1 1<br>f 1 ( x ) 1 − x 2 1 − x 2 1 + x 2<br>Domain off               (-1, 1)                     (-1, 1)                        R<br><!-- End of picture text -->

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 125 

# **EXERCISE 5.3** 



# **5.4  Exponential and Logarithmic Functions** 

Till now we have learnt some aspects of different classes of functions like polynomial functions, rational functions and trigonometric functions. In this section, we shall learn about a new class of (related) functions called exponential functions and logarithmic functions. It needs to be emphasized that many statements made in this section are motivational and precise proofs of these are well beyond the scope of this text. 

The Fig 5.9 gives a sketch of _y_ = _f_ 1( _x_ ) = _x_ , _y_ = _f_ 2( _x_ ) = _x_<sup>2</sup> , _y_ = _f_ 3( _x_ ) = _x_<sup>3</sup> and _y_ = _f_ 4( _x_ ) = _x_<sup>4</sup> . Observe that the curves get steeper as the power of _x_ increases. Steeper the curve, faster is the rate of growth. What this means is that for a fixed increment in the value of _x_ (> 1), the increment in the value of _y_ = _fn_ ( _x_ ) increases as _n_ increases for _n_ = 1, 2, 3, 4. It is conceivable that such a statement is true for all positive values of _n_ , 

Reprint 2026-27 

126 MATHEMATICS 

where _fn_ ( _x_ ) = _x_<sup>_n_</sup> . Essentially, this means that the graph of _y_ = _fn_ ( _x_ ) _leans_ more towards the _y_ -axis as _n_ increases. For example, consider _f_ 10( _x_ ) = _x_<sup>10</sup> and _f_ 15( _x_ ) = _x_<sup>15</sup> . If _x_ increases from 1 to 2, _f_ 10 increases from 1 to 2<sup>10</sup> whereas _f_ 15 increases from 1 to 2<sup>15</sup> . Thus, for the same increment in _x_ , _f_ 15 grow faster than _f_ 10. 

Upshot of the above discussion is that the growth of polynomial functions is dependent  on the degree of the polynomial function – higher the degree, greater is the growth. The next natural question is: 



<!-- Start of picture text -->
Fig  5.9<br><!-- End of picture text -->

Is there a function which grows faster than any polynomial function. The answer is in affirmative and an example of such a function is 

_y_ = _f_ ( _x_ ) = 10<sup>_x_</sup> . 

Our claim is that this function _f_ grows faster than _fn_ ( _x_ ) = _x_<sup>_n_</sup> for any positive integer _n_ . For example, we can prove that 10<sup>_x_</sup> grows faster than _f_ 100 ( _x_ ) = _x_<sup>100</sup> . For large values of _x_ like _x_ = 10<sup>3</sup> , note that _f_ 100 ( _x_ ) = (10<sup>3</sup> )<sup>100</sup> = 10<sup>300</sup> whereas _f_ (10<sup>3</sup> ) = 10103 = 10<sup>1000</sup> . Clearly _f_ ( _x_ ) is much greater than _f_ 100 ( _x_ ). It is not difficult to prove that for all _x_ > 10<sup>3</sup> , _f_ ( _x_ ) > _f_ 100 ( _x_ ). But we will not attempt to give a proof of this here. Similarly, by choosing large values of _x_ , one can verify that _f_ ( _x_ ) grows faster than _fn_ ( _x_ ) for any positive integer _n_ . 

**Definition 3** The exponential function with positive base _b_ > 1 is the function 



The graph of _y_ = 10<sup>_x_</sup> is given in the Fig 5.9. 

It is advised that the reader plots this graph for particular values of _b_ like 2, 3 and 4. Following are some of the salient features of the exponential functions: 

- (1) Domain of the exponential function is **R** , the set of all real numbers. 

- (2) Range of the exponential function is the set of all positive real numbers. 

- (3) The point (0, 1) is always on the graph of the exponential function (this is a restatement of the fact that _b_<sup>0</sup> = 1 for any real _b_ > 1). 

- (4) Exponential function is ever increasing; i.e., as we move from left to right, the graph rises above. 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 127 

- (5) For very large negative values of _x_ , the exponential function is very close to 0. In other words, in the second quadrant, the graph approaches _x_ -axis (but never meets it). 

Exponential function with base 10 is called the _common exponential function_ . In the Appendix A.1.4 of Class XI, it was observed that the sum of the series 



is a number between 2 and 3 and is denoted by _e_ . Using this _e_ as the base we obtain an extremely important exponential function _y_ = _e_<sup>_x_</sup> _._ 

This is called _natural exponential function_ . 

It would be interesting to know if the inverse of the exponential function exists and has _nice_ interpretation. This search motivates the following definition. 

**Definition 4** Let _b_ > 1 be a real number. Then we say logarithm of _a_ to base _b_ is _x_ if _b_<sup>_x_</sup> = _a_ . 

Logarithm of _a_ to base _b_ is denoted by log _b a_ . Thus log _b a_ = _x_ if _b_<sup>_x_</sup> = _a_ .  Let us work with a few explicit examples to get a feel for this. We know 2<sup>3</sup> = 8. In terms of logarithms, we may rewrite this as log2 8 = 3. Similarly, 10<sup>4</sup> = 10000 is equivalent to saying log10 10000 = 4. Also, 625 = 5<sup>4</sup> = 25<sup>2</sup> is equivalent to saying log5 625 = 4 or log25 625 = 2. 

On a slightly more mature note, fixing a  base _b_ > 1, we may look at logarithm as a function from positive real numbers to all real numbers. This function, called the _logarithmic function_ , is defined by 

log _b_ : **R**<sup>+</sup> → **R** _x_ → log _b x_ = _y_ if _b_<sup>_y_</sup> = _x_ 

As before if the base _b_ = 10, we say it is _common logarithms_ and if _b_ = _e_ , then we say it is _natural logarithms_ . Often natural logarithm is denoted by _ln_ . _In this chapter_ , _log x denotes the logarithm function to base e_ , i.e., _ln x_ will be written as simply log _x_ . The Fig 5.10 gives the plots of logarithm function to base 2, _e_ and 10. 

Some of the important observations about the logarithm function to any base _b_ > 1 are listed below: 

**Fig 5.10** 

Reprint 2026-27 

128 MATHEMATICS 

- (1) We cannot make a meaningful definition of logarithm of non-positive numbers and hence the domain of log function is **R**<sup>+</sup> . 

- (2) The range of log function is the set of all real numbers. 

- (3) The point (1, 0) is always on the graph of the log function. 

- (4) The log function is ever increasing, i.e., as we move from left to right the graph rises above. 

- (5) For _x_ very near to zero, the value of log _x_ can be made lesser than any given real number. In other words in the fourth quadrant the graph approaches _y_ -axis (but never meets it). 

- (6) Fig 5.11 gives the plot of _y_ = _e_<sup>_x_</sup> and _y_ = _ln x_ . It is of interest to observe that the two curves are the mirror images of each other reflected in the line _y_ = _x_ . 



<!-- Start of picture text -->
 Fig 5.11<br><!-- End of picture text -->

Two  properties of ‘log’ functions are proved below: 

- (1) There is a standard change of base rule to obtain log _a p_ in terms of log _b p_ . Let log _a p_ = α, log _b p_ = β and log _b a_ = γ. This means _a_<sup>α</sup> = _p_ , _b_<sup>β</sup> = _p_ and _b_<sup>γ</sup> = _a_ . Substituting the third equation in the first one, we have 



Using this in the second equation, we get 







- (2) Another interesting property of the log function is its effect on products. Let log _b pq_ = α. Then _b_<sup>α</sup> = _pq_ . If log _b p_ = β and log _b q_ = γ, then _b_<sup>β</sup> = _p_ and _b_<sup>γ</sup> = _q_ . But then _b_<sup>α</sup> = _pq_ = _b_<sup>β</sup> _b_<sup>γ</sup> = _b_<sup>β + γ</sup> 

which implies α = β + γ, i.e., 



Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 129 

A particularly interesting and important consequence of this is when _p_ = _q_ . In this case the above may be rewritten as 



An easy generalisation of this (left as an exercise!) is 

**log** **_b p_**<sup>**_n_**</sup> **=** **_n_ log** **_p_** 

for any positive integer _n_ . In fact this is true for any real number _n_ , but we will not attempt to prove this. On the similar lines the reader is invited to verify 



**Example 25** Is it true that _x_ = _e_<sup>log</sup><sup>_x_</sup> for all real _x_ ? 

**Solution** First, observe that the domain of log function is set of all positive real numbers. So the above equation is not true for non-positive real numbers. Now, let _y_ = _e_<sup>log</sup><sup>_x_</sup> . If _y_ > 0, we may take logarithm which gives us log _y_ = log ( _e_<sup>log</sup><sup>_x_</sup> ) = log _x_ . log _e_ = log _x_ . Thus _y_ = _x_ . Hence _x_ = _e_<sup>log</sup><sup>_x_</sup> is true only for positive values of _x_ . 

One of the striking properties of the natural exponential function in differential calculus is that it doesn’t change during the process of differentiation. This is captured in the following theorem whose proof we skip. 

## **Theorem 5*** 



**Example 26** Differentiate the following w.r.t. _x_ : 



## **Solution** 

(i) Let _y_ = _e_<sup>–</sup><sup>_x_</sup> . Using chain rule, we have 







_* Please see supplementary material on Page 222._ 

Reprint 2026-27 

130 MATHEMATICS 

(iii) Let _y_ = cos<sup>–1</sup> ( _e_<sup>_x_</sup> ). Using chain rule, we have 



(iv) Let _y_ = _e_<sup>cos</sup><sup>_x_</sup> . Using chain rule, we have 



# **<mark>EXERCISE 5.4</mark>** 

Differentiate the following w.r.t. _x_ : 



<!-- Start of picture text -->
ex sin−1 x x 3<br>1. 2. e 3. e<br>sin x<br>2 5<br>4. sin (tan –1 e – x ) 5. log (cos  e x ) 6. e x + e x +... + e x<br>cos x<br>7. e x , x  > 0 8. log (log  x ),  x  > 1 9. log x , x > 0<br><!-- End of picture text -->

**10.** cos (log _x_ + _e_<sup>_x_</sup> ), _x_ > 0 

# **5.5.  Logarithmic Differentiation** 

In this section, we will learn to differentiate certain special class of functions given in the form 



By taking logarithm (to base _e_ ) the above may be rewritten as 



Using chain rule we may differentiate this to get 

which implies that 



The main point to be noted in this method is that _f_ ( _x_ ) and _u_ ( _x_ ) must always be positive as otherwise their logarithms are not defined. This process of differentiation is known as _logarithms differentiation_ and is illustrated by the following examples: 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 131 





Taking logarithm on both sides, we have 



Now, differentiating both sides w.r.t. _x_ , we get 

or 



**Example 28** Differentiate _a_<sup>_x_</sup> w.r.t. _x_ , where _a_ is a positive constant. **Solution** Let _y_ = _a_<sup>_x_</sup> . Then 

log _y_ = _x_ log _a_ 

Differentiating both sides w.r.t. _x_ , we have 



Reprint 2026-27 

132 MATHEMATICS 

**Example 29** Differentiate _x_<sup>sin</sup><sup>_x_</sup> , _x_ > 0 w.r.t. _x_ . 

**Solution** Let _y_ = _x_<sup>sin</sup><sup>_x_</sup> _._ Taking logarithm on both sides, we have 

log _y_ = sin _x_ log _x_ 

Therefore 

or 

or 



_dy_ **Example 30** Find _dx_<sup>, if</sup><sup>_yx_+</sup><sup>_xy_+</sup><sup>_xx_=</sup><sup>_ab_.</sup> 

**Solution** Given that _y_<sup>_x_</sup> + _x_<sup>_y_</sup> + _x_<sup>_x_</sup> = _a_<sup>_b_</sup> . Putting _u_ = _y_<sup>_x_</sup> , _v_ = _x_<sup>_y_</sup> and _w_ = _x_<sup>_x_</sup> , we get _u_ + _v_ + _w_ = _a_<sup>_b_</sup> 



Now, _u_ = _y_<sup>_x_</sup> . Taking logarithm on both sides, we have 

log _u_ = _x_ log _y_ 

Differentiating both sides w.r.t. _x_ , we have 

So 



Also _v_ = _x_<sup>_y_</sup> 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 133 

Taking logarithm on both sides, we have 

log _v_ = _y_ log _x_ 

Differentiating both sides w.r.t. _x_ , we have 

So 



Again _w_ = _x_<sup>_x_</sup> Taking logarithm on both sides, we have 

log _w_ = _x_ log _x_ . 

Differentiating both sides w.r.t. _x_ , we have 

i.e. 



From (1), (2), (3), (4), we have 



Reprint 2026-27 

134 MATHEMATICS 

# **<mark>EXERCISE 5.5</mark>** 

Differentiate the functions given in Exercises 1 to 11 w.r.t. _x_ . 

**1.** cos _x_ . cos 2 _x_ . cos 3 _x_ 

**3.** (log _x_ )<sup>cos</sup><sup>_x_</sup> 

**5.** ( _x +_ 3)<sup>2</sup> . ( _x_ + 4)<sup>3</sup> . ( _x_ + 5)<sup>4</sup> 

**7.** (log _x_ )<sup>_x_</sup> + _x_<sup>log</sup><sup>_x_</sup> 

**9.** _x_<sup>sin</sup><sup>_x_</sup> + (sin _x_ )<sup>cos</sup><sup>_x_</sup> 



<!-- Start of picture text -->
( x −1) ( x − 2)<br>2.<br>( x − 3) ( x − 4) ( x − 5)<br>4. x x  – 2 sin  x<br>x  1 <br> 1  1+ x <br>6.  x +  + x<br> x <br>8. (sin  x ) x  + sin –1 x<br>10. xx cos x + xx 22 +−11<br><!-- End of picture text -->

- 1 

- **11.** ( _x_ cos _x_ )<sup>_x_</sup> + ( _x_ sin _x_ )<sup>_x_</sup> 

_dy_ Find _dx_<sup>of the functions given in Exercises 12 to 15.</sup> 

**12.** _x_<sup>_y_</sup> + _y_<sup>_x_</sup> = 1 **13.** _y_<sup>_x_</sup> = _x_<sup>_y_</sup> **14.** (cos _x_ )<sup>_y_</sup> = (cos _y_ )<sup>_x_</sup> **15.** _xy_ = _e_<sup>(</sup><sup>_x_–</sup><sup>_y_)</sup> 

**16.** Find the derivative of the function given by _f_ ( _x_ ) = (1 + _x_ ) (1 + _x_<sup>2</sup> ) (1 + _x_<sup>4</sup> ) (1 + _x_<sup>8</sup> ) and hence find _f_ ′(1). 

**17.** Differentiate ( _x_<sup>2</sup> – 5 _x_ + 8) ( _x_<sup>3</sup> + 7 _x_ + 9) in three ways mentioned below: 

(i) by using product rule 

(ii) by expanding the product to obtain a single polynomial. 

(iii) by logarithmic differentiation. Do they all give the same answer? 

**18.** If _u_ , _v_ and _w_ are functions of _x_ , then show that 



in two ways - first by repeated application of product rule, second by logarithmic differentiation. 

# **5.6  Derivatives of Functions in Parametric Forms** 

Sometimes the relation between two variables is neither explicit nor implicit, but some link of a third variable with each of the two variables, separately, establishes a relation between the first two variables. In such a situation, we say that the relation between 

Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 135 

them is expressed via a third variable. The third variable is called the parameter. More precisely, a relation expressed between two variables _x_ and _y_ in the form _x_ = _f_ ( _t_ ), _y_ = _g_ ( _t_ ) is said to be parametric form with _t_ as a parameter. 

In order to find derivative of function in such form, we have by chain rule. 





<!-- Start of picture text -->
⋅<br>dt  = dx dt<br>dy<br>dy dt  dx <br>or  whenever ≠ 0<br>dx  = dx  dt <br>dt<br>Thus ddxy  = gf ′′(( tt ))  as ddty = g ′( t ) and dxdt = f ′( t )   [provided  f ′( t ) ≠ 0]<br>dy<br>Example 31 Find  dx , if  x  =  a  cos θ,  y  =  a  sin θ.<br>Solution Given that<br>x  =  a  cos θ,  y  =  a  sin θ<br>dx dy<br>Therefore<br>d θ  = –  a  sin θ,  d θ  =  a  cos θ<br>dy<br>Hence dy d θ = a cosθ = − cot θ<br>dx  = dx − a sin θ<br>d θ<br>dy<br>Example 32  Find  , if  x  =  at 2 ,  y  = 2 at .<br>dx<br>Solution Given that  x  =  at 2 ,  y  = 2 at<br>dx dy<br>So<br>dt  = 2 at    and    dt = 2 a<br><!-- End of picture text -->

Reprint 2026-27 

136 MATHEMATICS 







_dy_ <mark>A</mark><sup>**<mark>Note</mark>**It may be noted here that</sup> _dx_<sup>is expressed in terms of parameter only</sup> without directly involving the main variables _x_ and _y_ . 





Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 137 

# **<mark>EXERCISE 5.6</mark>** 

If _x_ and _y_ are connected parametrically by the equations given in Exercises 1 to 10, _dy_ without eliminating the parameter, Find<sup>.</sup> 





**5.** _x_ = cos θ – cos 2θ, _y_ = sin θ – sin 2θ 





**10.** _x_ = _a_ (cos θ + θ sin θ), _y_ = _a_ (sin θ – θ cos θ) 



**5.7  Second Order Derivative** 



If _f_ ′( _x_ ) is differentiable, we may differentiate (1) again w.r.t. _x_ . Then, the left hand 

_d_  _dy_  side becomes   _dx_  _dx_ <sup>which is called the</sup><sup>_second order derivative_of</sup><sup>_y_w.r.t.</sup><sup>_x_and</sup> _d_ 2 _<u>y</u>_ is denoted by _dx_ 2 . The second order derivative of _f_ ( _x_ ) is denoted by _f_ ″( _x_ ). It is also denoted by D<sup>2</sup> _y_ or _y_ ″ or _y_ 2 if _y_ = _f_ ( _x_ ). We remark that higher order derivatives may be defined similarly. 

Reprint 2026-27 

138 MATHEMATICS 



**Solution** Given that _y_ = _x_<sup>3</sup> + tan _x_ . Then 

Therefore 



= 6 _x_ + 2 sec _x_ . sec _x_ tan _x_ = 6 _x_ + 2 sec<sup>2</sup> _x_ tan _x_ 





and 

Hence 



Therefore 



Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 139 



**Example 38** If _y_ = sin<sup>–1</sup> _x_ , show that (1 – _x_<sup>2</sup> ) **Solution** We have _y_ = sin<sup>–1</sup> _x_ . Then 



or 

So 

or 

or 

Hence 



**Alternatively** , Given that _y_ = sin<sup>–1</sup> _x_ , we have 



# **<mark>EXERCISE 5.7</mark>** 

Find the second order derivatives of the functions given in Exercises 1 to 10. 



Reprint 2026-27 

140 MATHEMATICS 









**17.** If _y_ = (tan<sup>–1</sup> _x_ )<sup>2</sup> , show that ( _x_<sup>2</sup> + 1)<sup>2</sup> _y_ 2 + 2 _x_ ( _x_<sup>2</sup> + 1) _y_ 1 = 2 

# **_Miscellaneous Examples_** 

**Example 39** Differentiate w.r.t. _x_ , the following function: 



**Solution** 







Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 141 

log <u>(log</u> _x_ <u>)</u> (ii) Let _y_ = log7 (log _x_ ) = log7 (by change of base formula). 

The function is defined for all real numbers _x_ > 1. Therefore 



**Example 40** Differentiate the following w.r.t. _x_ . 



## **Solution** 

- (i) Let _f_ ( _x_ ) = cos<sup>–1</sup> (sin _x_ ). Observe that this function is defined for all real numbers. We may rewrite this function as 





numbers, where cos _x_ ≠ – 1; i.e., at all odd multiplies of π. We may rewrite this function as 



Reprint 2026-27 

142 MATHEMATICS 



 _x_  Observe that we could cancel cos    2 <sup>in both numerator and denominator as it</sup> is not equal to zero. Thus _f_ ′( _x_ ) = 1. 2 





1 may rewrite this as 2 ≤ 2<sup>_x_+ 2</sup><sup>_x_which is true for all</sup><sup>_x_. Hence the function</sup> is defined at every real number. By putting 2<sup>_x_</sup> = tan θ, this function may be rewritten as 



Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 143 

**Example 41** Find _f_ ′( _x_ ) if _f_ ( _x_ ) = (sin _x_ )<sup>sin</sup><sup>_x_</sup> for all 0 < _x_ < π. 

**Solution** The function _y_ = (sin _x_ )<sup>sin</sup><sup>_x_</sup> is defined for all positive real numbers. Taking logarithms, we have 

Then 





Thus 

_dy dx_<sup>=</sup><sup>_y_((1 + log (sin</sup><sup>_x_)) cos</sup><sup>_x_) = (1 + log (sin</sup><sup>_x_)) ( sin</sup><sup>_x_)sin</sup><sup>_x_cos</sup><sup>_x_</sup> 



**Solution** Observe that both _y_ and _x_ are defined for all real _t_ ≠ 0. Clearly 



Similarly 



_dx_<sup>≠ 0 only if</sup><sup>_t_≠ ± 1. Thus for</sup><sup>_t_≠ ± 1,</sup> _dt_ 

Reprint 2026-27 

144 MATHEMATICS 



**Example 43** Differentiate sin<sup>2</sup> _x_ w.r.t. _e_<sup>cos</sup><sup>_x_</sup> . 

_du du_ / _dx_ **Solution** Let _u_ ( _x_ ) = sin<sup>2</sup> _x_ and _v_ ( _x_ ) = _e_<sup>cos</sup><sup>_x_</sup> . We want to find = . Clearly _dv dv_ / _dx_ 





# **_Miscellaneous Exercise on Chapter 5_** 

Differentiate w.r.t. _x_ the function in Exercises 1 to 11. 





**7.** (log _x_ )<sup>log</sup><sup>_x_</sup> , _x_ > 1 

**8.** cos ( _a_ cos _x_ + _b_ sin _x_ ), for some constant _a_ and _b_ . 



Reprint 2026-27 

CONTINUITY AND DIFFERENTIABILITY 145 





**15.** If ( _x_ – _a_ )<sup>2</sup> + ( _y_ – _b_ )<sup>2</sup> = _c_<sup>2</sup> , for some _c_ > 0, prove that 



is a constant independent of _a_ and _b_ . 



**18.** If _f_ ( _x_ ) = | _x_ |<sup>3</sup> , show that _f_ ″( _x_ ) exists for all real _x_ and find it. 

**19.** Using the fact that sin (A + B) = sin A cos B + cos A sin B and the differentiation, obtain the sum formula for cosines. 

**20.** Does there exist a function which is continuous everywhere but not differentiable at exactly two points? Justify your answer. 





Reprint 2026-27 

146 

MATHEMATICS 

# **_Summary_** 

- ®<sup>A real valued function is</sup><sup>**_continuous_**at a point in its domain if the limit of the</sup> function at that point equals the value of the function at that point. A function is continuous if it is continuous on the whole of its domain. 

- ®<sup>Sum, difference, product and quotient of continuous functions are continuous.</sup> i.e., if _f_ and _g_ are continuous functions, then 

   - ( _f_ ± _g_ ) ( _x_ ) = _f_ ( _x_ ) ± _g_ ( _x_ ) is continuous. 

   - ( _f_ . _g_ ) ( _x_ ) = _f_ ( _x_ ) . _g_ ( _x_ ) is continuous. 



- ®<sup>Every differentiable function is continuous, but the converse is not true.</sup> 

- ®<sup>Chain rule is rule to differentiate composites of functions. If</sup><sup>_f_=</sup><sup>_v_o</sup><sup>_u_,</sup><sup>_t_=</sup><sup>_u_(</sup><sup>_x_)</sup> 





- ®<sup>Following are some of the standard derivatives (in appropriate domains):</sup> 



- ®<sup>Logarithmic differentiation is a powerful technique to differentiate functions</sup> of the form _f_ ( _x_ ) = [ _u_ ( _x_ )]<sup>_v_(</sup><sup>_x_)</sup> . Here both _f_ ( _x_ ) and _u_ ( _x_ ) need to be positive for this technique to make sense. 

**— — v** 

Reprint 2026-27 

